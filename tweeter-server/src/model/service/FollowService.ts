// AI-assisted: see AI-ATTRIBUTION.md
import { FakeData, User, UserDto } from "tweeter-shared";
import { requireToken, requireValue, validatePageRequest } from "./ServiceErrors";

export class FollowService {
  public async loadMoreFollowers(
    token: string,
    userAlias: string,
    pageSize: number,
    lastItem: UserDto | null,
  ): Promise<[UserDto[], boolean]> {
    validatePageRequest(token, userAlias, pageSize);
    // TODO: Replace with the result of calling the database
    return this.getFakeUserPage(lastItem, pageSize, userAlias);
  }

  public async loadMoreFollowees(
    token: string,
    userAlias: string,
    pageSize: number,
    lastItem: UserDto | null,
  ): Promise<[UserDto[], boolean]> {
    validatePageRequest(token, userAlias, pageSize);
    // TODO: Replace with the result of calling the database
    return this.getFakeUserPage(lastItem, pageSize, userAlias);
  }

  public async getIsFollowerStatus(
    token: string,
    user: UserDto,
    selectedUser: UserDto,
  ): Promise<boolean> {
    requireToken(token);
    requireValue(user?.alias, "user");
    requireValue(selectedUser?.alias, "selectedUser");
    // TODO: Replace with the result of calling the database
    return FakeData.instance.isFollower();
  }

  public async getFolloweeCount(token: string, user: UserDto): Promise<number> {
    requireToken(token);
    requireValue(user?.alias, "user");
    // TODO: Replace with the result of calling the database
    return FakeData.instance.getFolloweeCount(user.alias);
  }

  public async getFollowerCount(token: string, user: UserDto): Promise<number> {
    requireToken(token);
    requireValue(user?.alias, "user");
    // TODO: Replace with the result of calling the database
    return FakeData.instance.getFollowerCount(user.alias);
  }

  // The follower is the user who owns the token; userToFollow is the followee.
  // Returns the followed user's updated [followerCount, followeeCount].
  public async follow(
    token: string,
    userToFollow: UserDto,
  ): Promise<[followerCount: number, followeeCount: number]> {
    requireToken(token);
    requireValue(userToFollow?.alias, "user");
    // TODO: Record the follow in the database
    return this.getFollowCounts(token, userToFollow);
  }

  public async unfollow(
    token: string,
    userToUnfollow: UserDto,
  ): Promise<[followerCount: number, followeeCount: number]> {
    requireToken(token);
    requireValue(userToUnfollow?.alias, "user");
    // TODO: Remove the follow from the database
    return this.getFollowCounts(token, userToUnfollow);
  }

  private async getFollowCounts(
    token: string,
    user: UserDto,
  ): Promise<[followerCount: number, followeeCount: number]> {
    const followerCount = await this.getFollowerCount(token, user);
    const followeeCount = await this.getFolloweeCount(token, user);
    return [followerCount, followeeCount];
  }

  private async getFakeUserPage(
    lastItem: UserDto | null,
    pageSize: number,
    userAlias: string,
  ): Promise<[UserDto[], boolean]> {
    const [items, hasMore] = FakeData.instance.getPageOfUsers(
      User.fromDto(lastItem),
      pageSize,
      userAlias,
    );
    return [items.map((user) => user.toDto()), hasMore];
  }
}
