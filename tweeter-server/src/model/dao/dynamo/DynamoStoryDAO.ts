// AI-assisted: see AI-ATTRIBUTION.md
import { PutCommand } from "@aws-sdk/lib-dynamodb";
import { StatusDto } from "tweeter-shared";
import { STORY_TABLE } from "../AwsConfig";
import { DataPage } from "../DataPage";
import { StoryDAO, StoryItem } from "../StoryDAO";
import { DynamoDAO } from "./DynamoDAO";

const AUTHOR = "author_alias";
const TIMESTAMP = "timestamp";
const POST = "post";

export class DynamoStoryDAO extends DynamoDAO implements StoryDAO {
  public async putStatus(status: StatusDto): Promise<void> {
    await this.client.send(
      new PutCommand({
        TableName: STORY_TABLE,
        Item: {
          [AUTHOR]: status.user.alias,
          [TIMESTAMP]: status.timestamp,
          [POST]: status.post,
        },
      }),
    );
  }

  public async getStoryPage(
    authorAlias: string,
    pageSize: number,
    lastTimestamp: number | null,
  ): Promise<DataPage<StoryItem>> {
    return this.queryPage(
      {
        TableName: STORY_TABLE,
        KeyConditionExpression: `${AUTHOR} = :alias`,
        ExpressionAttributeValues: { ":alias": authorAlias },
        ScanIndexForward: false, // newest first
      },
      pageSize,
      lastTimestamp === null ? undefined : { [AUTHOR]: authorAlias, [TIMESTAMP]: lastTimestamp },
      (item) => ({ post: item[POST], timestamp: item[TIMESTAMP] }),
    );
  }
}
