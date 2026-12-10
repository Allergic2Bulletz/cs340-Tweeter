// AI-assisted: see AI-ATTRIBUTION.md
import { DeleteCommand, GetCommand, PutCommand } from "@aws-sdk/lib-dynamodb";
import { FOLLOW_INDEX, FOLLOW_TABLE } from "../AwsConfig";
import { DataPage } from "../DataPage";
import { FollowDAO } from "../FollowDAO";
import { DynamoDAO } from "./DynamoDAO";

// Attribute names match the course's bulk-load script (FillFollowTableDao).
// The table is keyed (follower, followee); follow_index reverses the keys
// to answer "who follows X".
const FOLLOWER = "follower_alias";
const FOLLOWEE = "followee_alias";

export class DynamoFollowDAO extends DynamoDAO implements FollowDAO {
  public async putFollow(followerAlias: string, followeeAlias: string): Promise<boolean> {
    try {
      await this.client.send(
        new PutCommand({
          TableName: FOLLOW_TABLE,
          Item: { [FOLLOWER]: followerAlias, [FOLLOWEE]: followeeAlias },
          ConditionExpression: `attribute_not_exists(${FOLLOWER})`,
        }),
      );
      return true;
    } catch (error) {
      if (this.isConditionFailure(error)) {
        return false;
      }
      throw error;
    }
  }

  public async deleteFollow(followerAlias: string, followeeAlias: string): Promise<boolean> {
    try {
      await this.client.send(
        new DeleteCommand({
          TableName: FOLLOW_TABLE,
          Key: this.key(followerAlias, followeeAlias),
          ConditionExpression: `attribute_exists(${FOLLOWER})`,
        }),
      );
      return true;
    } catch (error) {
      if (this.isConditionFailure(error)) {
        return false;
      }
      throw error;
    }
  }

  public async isFollowing(followerAlias: string, followeeAlias: string): Promise<boolean> {
    const output = await this.client.send(
      new GetCommand({ TableName: FOLLOW_TABLE, Key: this.key(followerAlias, followeeAlias) }),
    );
    return output.Item !== undefined;
  }

  public async getFolloweeAliases(
    followerAlias: string,
    pageSize: number,
    lastFolloweeAlias: string | null,
  ): Promise<DataPage<string>> {
    return this.queryPage(
      {
        TableName: FOLLOW_TABLE,
        KeyConditionExpression: `${FOLLOWER} = :alias`,
        ExpressionAttributeValues: { ":alias": followerAlias },
      },
      pageSize,
      lastFolloweeAlias === null ? undefined : this.key(followerAlias, lastFolloweeAlias),
      (item) => item[FOLLOWEE],
    );
  }

  public async getFollowerAliases(
    followeeAlias: string,
    pageSize: number,
    lastFollowerAlias: string | null,
  ): Promise<DataPage<string>> {
    return this.queryPage(
      {
        TableName: FOLLOW_TABLE,
        IndexName: FOLLOW_INDEX,
        KeyConditionExpression: `${FOLLOWEE} = :alias`,
        ExpressionAttributeValues: { ":alias": followeeAlias },
      },
      pageSize,
      // An index cursor needs both the index keys and the table keys; here they are the same two attributes.
      lastFollowerAlias === null ? undefined : this.key(lastFollowerAlias, followeeAlias),
      (item) => item[FOLLOWER],
    );
  }

  private key(followerAlias: string, followeeAlias: string): Record<string, string> {
    return { [FOLLOWER]: followerAlias, [FOLLOWEE]: followeeAlias };
  }
}
