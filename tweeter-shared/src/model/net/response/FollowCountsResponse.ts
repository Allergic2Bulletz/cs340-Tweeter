// AI-assisted: see AI-ATTRIBUTION.md
import { TweeterResponse } from "./TweeterResponse";

// Returned by follow and unfollow: the displayed user's updated counts.
export interface FollowCountsResponse extends TweeterResponse {
  readonly followerCount: number;
  readonly followeeCount: number;
}
