// AI-assisted: see AI-ATTRIBUTION.md
import { GetCommand, PutCommand, UpdateCommand } from "@aws-sdk/lib-dynamodb";
import { UserDto } from "tweeter-shared";
import { USER_TABLE } from "../AwsConfig";
import { ItemAlreadyExistsError } from "../DAOErrors";
import { UserDAO, UserRecord } from "../UserDAO";
import { DynamoDAO } from "./DynamoDAO";

// Attribute names match the course's bulk-load script (FillUserTableDao).
const ALIAS = "alias";
const FIRST_NAME = "first_name";
const LAST_NAME = "last_name";
const IMAGE_URL = "image_url";
const PASSWORD_HASH = "password_hash";
const FOLLOWER_COUNT = "follower_count";
const FOLLOWEE_COUNT = "followee_count";

export class DynamoUserDAO extends DynamoDAO implements UserDAO {
  public async getUser(alias: string): Promise<UserRecord | null> {
    const output = await this.client.send(
      new GetCommand({ TableName: USER_TABLE, Key: { [ALIAS]: alias } }),
    );
    const item = output.Item;
    if (item === undefined) {
      return null;
    }
    return {
      user: this.toUserDto(item),
      passwordHash: item[PASSWORD_HASH],
      followerCount: item[FOLLOWER_COUNT] ?? 0,
      followeeCount: item[FOLLOWEE_COUNT] ?? 0,
    };
  }

  public async getUsers(aliases: string[]): Promise<UserDto[]> {
    const uniqueAliases = [...new Set(aliases)];
    const items = await this.batchGetAll(
      USER_TABLE,
      uniqueAliases.map((alias) => ({ [ALIAS]: alias })),
    );
    const usersByAlias = new Map(items.map((item) => [item[ALIAS], this.toUserDto(item)]));
    return aliases
      .map((alias) => usersByAlias.get(alias))
      .filter((user): user is UserDto => user !== undefined);
  }

  public async createUser(user: UserDto, passwordHash: string): Promise<void> {
    try {
      await this.client.send(
        new PutCommand({
          TableName: USER_TABLE,
          Item: {
            [ALIAS]: user.alias,
            [FIRST_NAME]: user.firstName,
            [LAST_NAME]: user.lastName,
            [IMAGE_URL]: user.imageUrl,
            [PASSWORD_HASH]: passwordHash,
            [FOLLOWER_COUNT]: 0,
            [FOLLOWEE_COUNT]: 0,
          },
          ConditionExpression: `attribute_not_exists(${ALIAS})`,
        }),
      );
    } catch (error) {
      if (this.isConditionFailure(error)) {
        throw new ItemAlreadyExistsError(`User ${user.alias} already exists`);
      }
      throw error;
    }
  }

  public async adjustFollowCounts(
    alias: string,
    followerDelta: number,
    followeeDelta: number,
  ): Promise<void> {
    await this.client.send(
      new UpdateCommand({
        TableName: USER_TABLE,
        Key: { [ALIAS]: alias },
        UpdateExpression: `ADD ${FOLLOWER_COUNT} :followerDelta, ${FOLLOWEE_COUNT} :followeeDelta`,
        ConditionExpression: `attribute_exists(${ALIAS})`,
        ExpressionAttributeValues: {
          ":followerDelta": followerDelta,
          ":followeeDelta": followeeDelta,
        },
      }),
    );
  }

  private toUserDto(item: Record<string, any>): UserDto {
    return {
      alias: item[ALIAS],
      firstName: item[FIRST_NAME],
      lastName: item[LAST_NAME],
      imageUrl: item[IMAGE_URL],
    };
  }
}
