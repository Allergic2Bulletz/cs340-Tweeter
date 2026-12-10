// AI-assisted: see AI-ATTRIBUTION.md
import { StatusDto } from "tweeter-shared";
import { FEED_TABLE, FEED_WRITES_PER_SECOND } from "../AwsConfig";
import { DataPage } from "../DataPage";
import { FeedDAO } from "../FeedDAO";
import { DynamoDAO } from "./DynamoDAO";

const OWNER = "owner_alias";
// "<13-digit timestamp>#<author alias>": sorts by time, and two authors
// posting in the same millisecond don't overwrite each other.
const SORT_KEY = "sort_key";
const TIMESTAMP = "timestamp";
const POST = "post";
// Copied from the author's user row so a feed page needs no other lookups.
const AUTHOR_ALIAS = "author_alias";
const AUTHOR_FIRST_NAME = "first_name";
const AUTHOR_LAST_NAME = "last_name";
const AUTHOR_IMAGE_URL = "image_url";

export class DynamoFeedDAO extends DynamoDAO implements FeedDAO {
  public async putFeedItems(ownerAliases: string[], status: StatusDto): Promise<void> {
    const sharedAttributes = {
      [SORT_KEY]: sortKey(status),
      [TIMESTAMP]: status.timestamp,
      [POST]: status.post,
      [AUTHOR_ALIAS]: status.user.alias,
      [AUTHOR_FIRST_NAME]: status.user.firstName,
      [AUTHOR_LAST_NAME]: status.user.lastName,
      [AUTHOR_IMAGE_URL]: status.user.imageUrl,
    };
    await this.batchPutAll(
      FEED_TABLE,
      ownerAliases.map((owner) => ({ [OWNER]: owner, ...sharedAttributes })),
      FEED_WRITES_PER_SECOND,
    );
  }

  public async getFeedPage(
    ownerAlias: string,
    pageSize: number,
    lastItem: StatusDto | null,
  ): Promise<DataPage<StatusDto>> {
    return this.queryPage(
      {
        TableName: FEED_TABLE,
        KeyConditionExpression: `${OWNER} = :alias`,
        ExpressionAttributeValues: { ":alias": ownerAlias },
        ScanIndexForward: false, // newest first
      },
      pageSize,
      lastItem === null ? undefined : { [OWNER]: ownerAlias, [SORT_KEY]: sortKey(lastItem) },
      (item) => ({
        post: item[POST],
        timestamp: item[TIMESTAMP],
        user: {
          alias: item[AUTHOR_ALIAS],
          firstName: item[AUTHOR_FIRST_NAME],
          lastName: item[AUTHOR_LAST_NAME],
          imageUrl: item[AUTHOR_IMAGE_URL],
        },
      }),
    );
  }
}

// Pad the timestamp to 13 digits so that lexicographic order matches chronological order.
function sortKey(status: StatusDto): string {
  return `${String(status.timestamp).padStart(13, "0")}#${status.user.alias}`;
}
