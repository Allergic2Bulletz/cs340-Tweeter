// AI-assisted: see AI-ATTRIBUTION.md
import { DataPage } from "./DataPage";

// Follow relationships, stored as alias pairs. Paging cursors are the last
// alias of the previous page (null for the first page).
export interface FollowDAO {
  // Returns false if the follow already existed (nothing changed).
  putFollow(followerAlias: string, followeeAlias: string): Promise<boolean>;

  // Returns false if there was no follow to delete (nothing changed).
  deleteFollow(followerAlias: string, followeeAlias: string): Promise<boolean>;

  isFollowing(followerAlias: string, followeeAlias: string): Promise<boolean>;

  // The users that followerAlias follows.
  getFolloweeAliases(
    followerAlias: string,
    pageSize: number,
    lastFolloweeAlias: string | null,
  ): Promise<DataPage<string>>;

  // The users who follow followeeAlias.
  getFollowerAliases(
    followeeAlias: string,
    pageSize: number,
    lastFollowerAlias: string | null,
  ): Promise<DataPage<string>>;
}
