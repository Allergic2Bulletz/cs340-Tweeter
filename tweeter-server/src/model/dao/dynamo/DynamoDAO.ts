// AI-assisted: see AI-ATTRIBUTION.md
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import {
  BatchGetCommand,
  BatchWriteCommand,
  DynamoDBDocumentClient,
  QueryCommand,
  QueryCommandInput,
} from "@aws-sdk/lib-dynamodb";
import { DataPage } from "../DataPage";
import { REGION } from "../AwsConfig";

type Item = Record<string, any>;

// One client per Lambda container, created when the module loads (M4 FAQ:
// "My lambdas are really slow"). Only lib-dynamodb commands are sent through it.
const documentClient = DynamoDBDocumentClient.from(new DynamoDBClient({ region: REGION }), {
  marshallOptions: { removeUndefinedValues: true },
});

const BATCH_WRITE_LIMIT = 25;
const BATCH_GET_LIMIT = 100;
const MAX_RETRY_DELAY_MS = 2000;

// Shared plumbing for the DynamoDB DAOs: paging and batch reads and writes.
export abstract class DynamoDAO {
  protected readonly client = documentClient;

  // Runs one page of a query. lastKey is the previous page's last item key,
  // or undefined for the first page.
  protected async queryPage<T>(
    params: QueryCommandInput,
    pageSize: number,
    lastKey: Item | undefined,
    mapItem: (item: Item) => T,
  ): Promise<DataPage<T>> {
    const output = await this.client.send(
      new QueryCommand({ ...params, Limit: pageSize, ExclusiveStartKey: lastKey }),
    );
    const items = (output.Items ?? []).map(mapItem);
    return [items, output.LastEvaluatedKey !== undefined];
  }

  // Writes any number of items, 25 per request, retrying unprocessed items
  // (M4 FAQ: "not all items are returned") with a growing delay.
  protected async batchPutAll(table: string, items: Item[]): Promise<void> {
    for (let start = 0; start < items.length; start += BATCH_WRITE_LIMIT) {
      let requests: any[] = items
        .slice(start, start + BATCH_WRITE_LIMIT)
        .map((item) => ({ PutRequest: { Item: item } }));

      for (let attempt = 0; requests.length > 0; attempt++) {
        if (attempt > 0) {
          await sleep(retryDelay(attempt));
        }
        const output = await this.client.send(
          new BatchWriteCommand({ RequestItems: { [table]: requests } }),
        );
        requests = output.UnprocessedItems?.[table] ?? [];
      }
    }
  }

  // Reads items by key, 100 per request, retrying unprocessed keys.
  // The results come back in no particular order.
  protected async batchGetAll(table: string, keys: Item[]): Promise<Item[]> {
    const results: Item[] = [];
    for (let start = 0; start < keys.length; start += BATCH_GET_LIMIT) {
      let pending: Item[] = keys.slice(start, start + BATCH_GET_LIMIT);

      for (let attempt = 0; pending.length > 0; attempt++) {
        if (attempt > 0) {
          await sleep(retryDelay(attempt));
        }
        const output = await this.client.send(
          new BatchGetCommand({ RequestItems: { [table]: { Keys: pending } } }),
        );
        results.push(...(output.Responses?.[table] ?? []));
        pending = (output.UnprocessedKeys?.[table]?.Keys as Item[] | undefined) ?? [];
      }
    }
    return results;
  }

  // True if the error is DynamoDB rejecting a write whose condition was false.
  protected isConditionFailure(error: unknown): boolean {
    return (error as { name?: string })?.name === "ConditionalCheckFailedException";
  }
}

function retryDelay(attempt: number): number {
  return Math.min(50 * 2 ** attempt, MAX_RETRY_DELAY_MS);
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
