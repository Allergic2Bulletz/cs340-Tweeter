// AI-assisted: see AI-ATTRIBUTION.md
//
// M4B bulk load: gives one user thousands of followers, for the performance test.
// Adapted from the course's dynamodb-batch-write-example.md.
//
//   npm run load-followers                      (@popular, 10,000 followers)
//   FOLLOWER_COUNT=500 npm run load-followers   (fewer, e.g. for a trial run)
//
// 1. Registers the popular user through the API (or logs in if it exists), so
//    it is a normal account that can log in with password "password".
// 2. Writes @follower1..@followerN straight to DynamoDB (users, then follows),
//    25 items per BatchWriteCommand, paced to WRITES_PER_SECOND so it stays
//    under the tables' provisioned write capacity. Raise user, follow and
//    follow_index WCU first (template.yaml), and lower them afterwards.
// 3. Counts the popular user's followers on the index and stores that count,
//    so re-running the script never inflates follower_count.
// Safe to re-run: every write is a put of the same item.

import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import {
  BatchWriteCommand,
  DynamoDBDocumentClient,
  QueryCommand,
  UpdateCommand,
} from "@aws-sdk/lib-dynamodb";
import bcrypt from "bcryptjs";

const API_URL =
  process.env.API_URL ?? "https://7d4un1p1od.execute-api.us-west-2.amazonaws.com/prod";
const REGION = process.env.AWS_REGION ?? "us-west-2";
const USER_TABLE = "tweeter_user";
const FOLLOW_TABLE = "tweeter_follow";
const FOLLOW_INDEX = "follow_index";

const POPULAR = { firstName: "Popular", lastName: "User", alias: process.env.POPULAR_ALIAS ?? "@popular" };
const PASSWORD = "password";
const FOLLOWER_COUNT = Number(process.env.FOLLOWER_COUNT ?? 10000);
const WRITES_PER_SECOND = Number(process.env.WRITES_PER_SECOND ?? 90);
const BATCH_SIZE = 25;

// A 1x1 PNG, just so registration has an image to upload.
const TINY_PNG =
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";

const client = DynamoDBDocumentClient.from(new DynamoDBClient({ region: REGION }));

async function main() {
  const popular = await registerOrLogin();
  const imageUrl = popular.user.imageUrl;
  console.log(`${POPULAR.alias} ready; loading ${FOLLOWER_COUNT} followers at ~${WRITES_PER_SECOND} writes/s`);

  // One hash for every follower: bcrypt is slow on purpose, and they all share a password.
  const passwordHash = await bcrypt.hash(PASSWORD, 10);
  const aliases = Array.from({ length: FOLLOWER_COUNT }, (_, i) => `@follower${i + 1}`);

  await writeAll(
    "users",
    USER_TABLE,
    aliases.map((alias, i) => ({
      alias,
      first_name: "Follower",
      last_name: String(i + 1),
      image_url: imageUrl,
      password_hash: passwordHash,
      follower_count: 0,
      followee_count: 1,
    })),
  );
  await writeAll(
    "follows",
    FOLLOW_TABLE,
    aliases.map((alias) => ({ follower_alias: alias, followee_alias: POPULAR.alias })),
  );

  const count = await countFollowers(POPULAR.alias);
  await client.send(
    new UpdateCommand({
      TableName: USER_TABLE,
      Key: { alias: POPULAR.alias },
      UpdateExpression: "SET follower_count = :count",
      ExpressionAttributeValues: { ":count": count },
    }),
  );
  console.log(`${POPULAR.alias} has ${count} followers (follower_count set to match)`);
}

async function registerOrLogin() {
  try {
    const response = await post("/user/register", {
      ...POPULAR,
      password: PASSWORD,
      userImageBytes: TINY_PNG,
      imageFileExtension: "png",
    });
    console.log(`Registered ${POPULAR.alias}`);
    return response;
  } catch (error) {
    if (!String(error.message).includes("already taken")) {
      throw error;
    }
    return post("/user/login", { alias: POPULAR.alias, password: PASSWORD });
  }
}

// Writes items 25 at a time, no faster than WRITES_PER_SECOND on average,
// resending unprocessed items and waiting out throttling errors.
async function writeAll(label, table, items) {
  const started = Date.now();
  for (let start = 0; start < items.length; start += BATCH_SIZE) {
    const earliest = started + (start / WRITES_PER_SECOND) * 1000;
    await sleep(earliest - Date.now());

    let requests = items.slice(start, start + BATCH_SIZE).map((Item) => ({ PutRequest: { Item } }));
    for (let attempt = 0; requests.length > 0; attempt++) {
      if (attempt > 0) {
        await sleep(Math.min(100 * 2 ** attempt, 5000));
      }
      try {
        const output = await client.send(new BatchWriteCommand({ RequestItems: { [table]: requests } }));
        requests = output.UnprocessedItems?.[table] ?? [];
      } catch (error) {
        if (error.name !== "ProvisionedThroughputExceededException" && error.name !== "ThrottlingException") {
          throw error;
        }
      }
    }

    const done = Math.min(start + BATCH_SIZE, items.length);
    if (done % 1000 === 0 || done === items.length) {
      console.log(`  ${label}: ${done}/${items.length} (${((Date.now() - started) / 1000).toFixed(0)} s)`);
    }
  }
}

async function countFollowers(alias) {
  let count = 0;
  let lastKey;
  do {
    const output = await client.send(
      new QueryCommand({
        TableName: FOLLOW_TABLE,
        IndexName: FOLLOW_INDEX,
        KeyConditionExpression: "followee_alias = :alias",
        ExpressionAttributeValues: { ":alias": alias },
        Select: "COUNT",
        ExclusiveStartKey: lastKey,
      }),
    );
    count += output.Count ?? 0;
    lastKey = output.LastEvaluatedKey;
  } while (lastKey);
  return count;
}

async function post(path, body) {
  const response = await fetch(API_URL + path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const json = await response.json().catch(() => null);
  if (!response.ok || json?.success === false) {
    throw new Error(`${path} failed (${response.status}): ${json?.error ?? json?.message}`);
  }
  return json;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, Math.max(0, ms)));
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
