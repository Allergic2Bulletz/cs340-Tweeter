// AI-assisted: see AI-ATTRIBUTION.md
import {
  SendMessageBatchCommand,
  SendMessageBatchRequestEntry,
  SendMessageCommand,
  SQSClient,
} from "@aws-sdk/client-sqs";
import { StatusDto } from "tweeter-shared";
import { POST_STATUS_QUEUE_URL, REGION, UPDATE_FEED_QUEUE_URL } from "../AwsConfig";
import { PostStatusMessage, StatusQueueDAO, UpdateFeedMessage } from "../StatusQueueDAO";

// One client per Lambda container, like the DynamoDB client.
const sqsClient = new SQSClient({ region: REGION });

const SEND_BATCH_LIMIT = 10; // SQS accepts at most 10 messages per SendMessageBatch
const MAX_SEND_ATTEMPTS = 5;

export class SqsStatusQueueDAO implements StatusQueueDAO {
  public async sendPostStatusMessage(status: StatusDto): Promise<void> {
    const message: PostStatusMessage = { status };
    await sqsClient.send(
      new SendMessageCommand({ QueueUrl: POST_STATUS_QUEUE_URL, MessageBody: JSON.stringify(message) }),
    );
  }

  public async sendUpdateFeedMessages(status: StatusDto, followerAliasJobs: string[][]): Promise<void> {
    const entries: SendMessageBatchRequestEntry[] = followerAliasJobs.map((followerAliases, index) => {
      const message: UpdateFeedMessage = { status, followerAliases };
      return { Id: String(index), MessageBody: JSON.stringify(message) };
    });

    for (let start = 0; start < entries.length; start += SEND_BATCH_LIMIT) {
      await this.sendBatch(entries.slice(start, start + SEND_BATCH_LIMIT));
    }
  }

  // A batch can partly fail; resend just the failed entries a few times.
  private async sendBatch(entries: SendMessageBatchRequestEntry[]): Promise<void> {
    let pending = entries;
    for (let attempt = 1; pending.length > 0; attempt++) {
      const output = await sqsClient.send(
        new SendMessageBatchCommand({ QueueUrl: UPDATE_FEED_QUEUE_URL, Entries: pending }),
      );
      const failedIds = new Set((output.Failed ?? []).map((failure) => failure.Id));
      pending = pending.filter((entry) => failedIds.has(entry.Id));

      if (pending.length > 0 && attempt >= MAX_SEND_ATTEMPTS) {
        throw new Error(`Could not queue ${pending.length} update-feed messages: ${output.Failed?.[0]?.Message}`);
      }
    }
  }
}
