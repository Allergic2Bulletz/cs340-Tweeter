// AI-assisted: see AI-ATTRIBUTION.md
//
// Seeds test data through the deployed API, so it goes through the real
// register (bcrypt + S3), follow and post code paths.
//
//   npm run seed                                   (seed accounts only)
//   DEV_ALIAS=@dev DEV_PASSWORD=... npm run seed   (also connect your own account)
//
// Creates @seedmain plus 12 seed users (all with password "password"):
//   - every seed user follows @seedmain, and @seedmain follows every seed user
//   - @seedmain posts 12 statuses (its story; also lands in the seed users' feeds)
//   - every seed user posts 1 status (lands in @seedmain's feed, 12 items)
//   - @posttester exists with no follows, for the M4B integration test
//     (tweeter-web/test/integration), so its test posts reach no one's feed
//   - with DEV_ALIAS/DEV_PASSWORD: the seed users follow you and you follow
//     them; if your feed is empty, each seed user then posts once more so it
//     lands in your feed (a post only reaches people already following)
// Safe to re-run: existing accounts are logged into instead of registered,
// follows are idempotent, and users who already have posts don't post again.

import zlib from "node:zlib";

const API_URL =
  process.env.API_URL ?? "https://7d4un1p1od.execute-api.us-west-2.amazonaws.com/prod";
const PASSWORD = "password";
const MAIN = { firstName: "Seed", lastName: "Main", alias: "@seedmain" };
const POST_TESTER = { firstName: "Post", lastName: "Tester", alias: "@posttester" };
const FIRST_NAMES = [
  "Ada", "Brook", "Cyrus", "Dana", "Ezra", "Fern",
  "Gus", "Hazel", "Ivan", "Juno", "Kit", "Luz",
];
const SEED_USERS = FIRST_NAMES.map((firstName, i) => ({
  firstName,
  lastName: "Seed",
  alias: `@seed${i + 1}`,
}));

async function main() {
  console.log(`Seeding ${API_URL}`);

  const seedMain = await registerOrLogin(MAIN, 0);
  await registerOrLogin(POST_TESTER, SEED_USERS.length + 1);
  const seeds = [];
  for (const [i, user] of SEED_USERS.entries()) {
    seeds.push(await registerOrLogin(user, i + 1));
  }

  console.log("Following @seedmain <-> seed users");
  for (const seed of seeds) {
    await follow(seed, seedMain.user);
    await follow(seedMain, seed.user);
  }

  const dev = await loginDevAccount();
  if (dev !== null) {
    console.log(`Following ${dev.user.alias} <-> seed users`);
    for (const seed of seeds) {
      await follow(seed, dev.user);
      await follow(dev, seed.user);
    }
  }

  // Posts come after the follows: a status only goes to the feeds of users
  // who follow the author at the time it is posted.
  console.log("Posting statuses");
  const mainPosts = Array.from({ length: 12 }, (_, i) => {
    const friend = SEED_USERS[i % SEED_USERS.length].alias;
    return `Seed post ${i + 1} from @seedmain. Say hi to ${friend}! More at https://byu.edu`;
  });
  await postIfStoryEmpty(seedMain, mainPosts);
  for (const seed of seeds) {
    await postIfStoryEmpty(seed, [
      `Hello from ${seed.user.alias}, a friend of @seedmain. https://www.byu.edu/`,
    ]);
  }

  // Seed users who posted before you followed them aren't in your feed, so
  // if your feed is empty they post once more, now that you follow them.
  if (dev !== null && (await isFeedEmpty(dev))) {
    for (const seed of seeds) {
      await post("/status/post", {
        token: seed.token,
        newStatus: {
          post: `Hi ${dev.user.alias}, thanks for the follow! - ${seed.user.alias}`,
          user: seed.user,
          timestamp: Date.now(),
        },
      });
    }
    console.log(`Seed users posted to ${dev.user.alias}'s feed`);
  }

  console.log("\nDone. Log in as @seedmain / password to see every tab populated.");
  if (dev === null) {
    console.log("(Set DEV_ALIAS and DEV_PASSWORD to also connect your own account.)");
  }
}

async function registerOrLogin(person, colorIndex) {
  try {
    const response = await post("/user/register", {
      ...person,
      password: PASSWORD,
      userImageBytes: makeAvatarPng(colorIndex).toString("base64"),
      imageFileExtension: "png",
    });
    console.log(`Registered ${person.alias}`);
    return response;
  } catch (error) {
    if (!String(error.message).includes("already taken")) {
      throw error;
    }
    console.log(`${person.alias} exists; logging in`);
    return post("/user/login", { alias: person.alias, password: PASSWORD });
  }
}

async function loginDevAccount() {
  const alias = process.env.DEV_ALIAS;
  const password = process.env.DEV_PASSWORD;
  if (!alias || !password) {
    return null;
  }
  return post("/user/login", { alias, password });
}

async function isFeedEmpty(session) {
  const feed = await post("/status/feed", {
    token: session.token,
    userAlias: session.user.alias,
    pageSize: 1,
    lastItem: null,
  });
  return feed.items.length === 0;
}

async function follow(session, userToFollow) {
  await post("/follow/follow", { token: session.token, user: userToFollow });
}

async function postIfStoryEmpty(session, posts) {
  const story = await post("/status/story", {
    token: session.token,
    userAlias: session.user.alias,
    pageSize: 1,
    lastItem: null,
  });
  if (story.items.length > 0) {
    console.log(`${session.user.alias} already has posts; skipping`);
    return;
  }
  for (const text of posts) {
    await post("/status/post", {
      token: session.token,
      newStatus: { post: text, user: session.user, timestamp: Date.now() },
    });
  }
  console.log(`${session.user.alias} posted ${posts.length}`);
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

// A small solid-color PNG avatar, a different hue for each user, built by
// hand so the script needs no image files or packages.
function makeAvatarPng(colorIndex, size = 64) {
  const [r, g, b] = hueToRgb((colorIndex * 360) / (SEED_USERS.length + 1));
  const row = Buffer.alloc(1 + size * 3);
  for (let x = 0; x < size; x++) {
    row.set([r, g, b], 1 + x * 3);
  }
  const pixels = Buffer.concat(Array.from({ length: size }, () => row));

  const header = Buffer.alloc(13);
  header.writeUInt32BE(size, 0);
  header.writeUInt32BE(size, 4);
  header.set([8, 2, 0, 0, 0], 8); // 8-bit RGB, no interlace

  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    pngChunk("IHDR", header),
    pngChunk("IDAT", zlib.deflateSync(pixels)),
    pngChunk("IEND", Buffer.alloc(0)),
  ]);
}

function pngChunk(type, data) {
  const typeAndData = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(typeAndData));
  return Buffer.concat([length, typeAndData, crc]);
}

function crc32(bytes) {
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc ^= byte;
    for (let k = 0; k < 8; k++) {
      crc = crc & 1 ? (crc >>> 1) ^ 0xedb88320 : crc >>> 1;
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function hueToRgb(hue) {
  const f = (n) => {
    const k = (n + hue / 60) % 6;
    return Math.round(255 * (0.75 - 0.45 * Math.max(0, Math.min(k, 4 - k, 1))));
  };
  return [f(5), f(3), f(1)];
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
