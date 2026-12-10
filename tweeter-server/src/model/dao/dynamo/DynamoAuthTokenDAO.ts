// AI-assisted: see AI-ATTRIBUTION.md
import { DeleteCommand, GetCommand, PutCommand, UpdateCommand } from "@aws-sdk/lib-dynamodb";
import { AUTHTOKEN_TABLE } from "../AwsConfig";
import { AuthTokenDAO, AuthTokenRecord } from "../AuthTokenDAO";
import { DynamoDAO } from "./DynamoDAO";

const TOKEN = "token";
const ALIAS = "alias";
const LAST_USED = "last_used";
// DynamoDB TTL attribute (epoch seconds). It only cleans up old rows, and may
// take days to do it; the expiry rule itself is checked by the service.
const EXPIRES_AT = "expires_at";
const CLEANUP_AFTER_SECONDS = 24 * 60 * 60;

export class DynamoAuthTokenDAO extends DynamoDAO implements AuthTokenDAO {
  public async putToken(record: AuthTokenRecord): Promise<void> {
    await this.client.send(
      new PutCommand({
        TableName: AUTHTOKEN_TABLE,
        Item: {
          [TOKEN]: record.token,
          [ALIAS]: record.alias,
          [LAST_USED]: record.lastUsed,
          [EXPIRES_AT]: cleanupTime(record.lastUsed),
        },
      }),
    );
  }

  public async getToken(token: string): Promise<AuthTokenRecord | null> {
    const output = await this.client.send(
      new GetCommand({ TableName: AUTHTOKEN_TABLE, Key: { [TOKEN]: token } }),
    );
    const item = output.Item;
    if (item === undefined) {
      return null;
    }
    return { token: item[TOKEN], alias: item[ALIAS], lastUsed: item[LAST_USED] };
  }

  // Does nothing if the token no longer exists (e.g. it was just logged out),
  // instead of letting the update create a partial row.
  public async updateLastUsed(token: string, lastUsed: number): Promise<void> {
    try {
      await this.client.send(
        new UpdateCommand({
          TableName: AUTHTOKEN_TABLE,
          Key: { [TOKEN]: token },
          UpdateExpression: `SET ${LAST_USED} = :lastUsed, ${EXPIRES_AT} = :expiresAt`,
          // "token" is a DynamoDB reserved word, so the expression uses a placeholder.
          ConditionExpression: "attribute_exists(#token)",
          ExpressionAttributeNames: { "#token": TOKEN },
          ExpressionAttributeValues: {
            ":lastUsed": lastUsed,
            ":expiresAt": cleanupTime(lastUsed),
          },
        }),
      );
    } catch (error) {
      if (!this.isConditionFailure(error)) {
        throw error;
      }
    }
  }

  public async deleteToken(token: string): Promise<void> {
    await this.client.send(
      new DeleteCommand({ TableName: AUTHTOKEN_TABLE, Key: { [TOKEN]: token } }),
    );
  }
}

function cleanupTime(lastUsedMs: number): number {
  return Math.floor(lastUsedMs / 1000) + CLEANUP_AFTER_SECONDS;
}
