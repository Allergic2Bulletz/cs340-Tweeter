// AI-assisted: see AI-ATTRIBUTION.md

// Resource names come from the environment variables set in template.yaml
// (Globals.Function.Environment), so renaming a table is a one-line change there.
// The defaults let local scripts run without setting anything.

export const REGION = process.env.AWS_REGION ?? "us-west-2";

export const USER_TABLE = process.env.USER_TABLE ?? "tweeter_user";
export const AUTHTOKEN_TABLE = process.env.AUTHTOKEN_TABLE ?? "tweeter_authtoken";
export const FOLLOW_TABLE = process.env.FOLLOW_TABLE ?? "tweeter_follow";
export const FOLLOW_INDEX = process.env.FOLLOW_INDEX ?? "follow_index";
export const STORY_TABLE = process.env.STORY_TABLE ?? "tweeter_story";
export const FEED_TABLE = process.env.FEED_TABLE ?? "tweeter_feed";

export const IMAGE_BUCKET = process.env.IMAGE_BUCKET ?? "tweeter-profile-images-ae8aa6";
