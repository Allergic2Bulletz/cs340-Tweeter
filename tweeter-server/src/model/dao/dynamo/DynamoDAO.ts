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
// A request rejected outright for exceeding capacity is retried this many times
// (on top of the SDK's own retries) before the error is passed on.
const MAX_THROTTLE_RETRIES = 10;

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

  // Writes any number of items, 25 per request, with a growing delay before
  // each retry. Two kinds of throttling are retried:
  // - a partial throttle returns the items it skipped (M4 FAQ: "not all items
  //   are returned"), which are resent;
  // - a full throttle throws ProvisionedThroughputExceededException. Retrying it
  //   here keeps an SQS-triggered Lambda from failing and sending its whole
  //   message back to the queue.
  // maxItemsPerSecond > 0 spaces the requests out so the average write rate
  // stays at or under it.
  protected async batchPutAll(table: string, items: Item[], maxItemsPerSecond = 0): Promise<void> {
    const started = Date.now();
    for (let start = 0; start < items.length; start += BATCH_WRITE_LIMIT) {
      if (maxItemsPerSecond > 0) {
        await sleep(started + (start / maxItemsPerSecond) * 1000 - Date.now());
      }
      let requests: any[] = items
        .slice(start, start + BATCH_WRITE_LIMIT)
        .map((item) => ({ PutRequest: { Item: item } }));
      let throttleRetries = 0;

      for (let attempt = 0; requests.length > 0; attempt++) {
        if (attempt > 0) {
          await sleep(retryDelay(attempt));
        }
        try {
          const output = await this.client.send(
            new BatchWriteCommand({ RequestItems: { [table]: requests } }),
          );
          requests = output.UnprocessedItems?.[table] ?? [];
        } catch (error) {
          if (!isThrottle(error) || ++throttleRetries > MAX_THROTTLE_RETRIES) {
            throw error;
          }
        }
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

function isThrottle(error: unknown): boolean {
  const name = (error as { name?: string })?.name;
  return name === "ProvisionedThroughputExceededException" || name === "ThrottlingException";
}

function retryDelay(attempt: number): number {
  return Math.min(50 * 2 ** attempt, MAX_RETRY_DELAY_MS);
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, Math.max(0, ms)));
}
