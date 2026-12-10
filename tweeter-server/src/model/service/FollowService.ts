// AI-assisted: see AI-ATTRIBUTION.md
import { StatusDto, UserDto } from "tweeter-shared";
import { DAOFactory } from "../dao/DAOFactory";
import { DataPage } from "../dao/DataPage";
import { FollowDAO } from "../dao/FollowDAO";
import { StatusQueueDAO } from "../dao/StatusQueueDAO";
import { UserDAO, UserRecord } from "../dao/UserDAO";
import { AuthorizationService } from "./AuthorizationService";
import { badRequest, requireValue, validatePageRequest } from "./ServiceErrors";

type FollowCounts = [followerCount: number, followeeCount: number];

// Followers per update-feed message (one job). Tuning knob for M4B throughput:
// 10,000 followers make 5 jobs, one for each of the 5 update-feed Lambdas, all
// running at once (~105 s at 19 writes/s each). Fewer, longer jobs avoid the
// idle gaps SQS leaves between one job finishing and the next starting.
const FOLLOWERS_PER_JOB = 2000;
// Followers read per query while splitting them into jobs: 5 jobs, ~0.7 MB
// (DynamoDB returns at most 1 MB per query).
const FOLLOWER_READ_PAGE_SIZE = FOLLOWERS_PER_JOB * 5;

export class FollowService {
  private readonly followDAO: FollowDAO;
  private readonly userDAO: UserDAO;
  private readonly statusQueueDAO: StatusQueueDAO;
  private readonly authorizationService: AuthorizationService;

  public constructor(daoFactory: DAOFactory) {
    this.followDAO = daoFactory.createFollowDAO();
    this.userDAO = daoFactory.createUserDAO();
    this.statusQueueDAO = daoFactory.createStatusQueueDAO();
    this.authorizationService = new AuthorizationService(daoFactory);
  }

  // The users who follow userAlias.
  public async loadMoreFollowers(
    token: string,
    userAlias: string,
    pageSize: number,
    lastItem: UserDto | null,
  ): Promise<DataPage<UserDto>> {
    return this.loadUserPage(token, userAlias, pageSize, lastItem, (alias, size, last) =>
      this.followDAO.getFollowerAliases(alias, size, last),
    );
  }

  // The users userAlias follows.
  public async loadMoreFollowees(
    token: string,
    userAlias: string,
    pageSize: number,
    lastItem: UserDto | null,
  ): Promise<DataPage<UserDto>> {
    return this.loadUserPage(token, userAlias, pageSize, lastItem, (alias, size, last) =>
      this.followDAO.getFolloweeAliases(alias, size, last),
    );
  }

  // Whether user follows selectedUser.
  public async getIsFollowerStatus(
    token: string,
    user: UserDto,
    selectedUser: UserDto,
  ): Promise<boolean> {
    await this.authorizationService.authenticate(token);
    requireValue(user?.alias, "user");
    requireValue(selectedUser?.alias, "selectedUser");
    return this.followDAO.isFollowing(user.alias, selectedUser.alias);
  }

  public async getFolloweeCount(token: string, user: UserDto): Promise<number> {
    await this.authorizationService.authenticate(token);
    return (await this.requireUser(user)).followeeCount;
  }

  public async getFollowerCount(token: string, user: UserDto): Promise<number> {
    await this.authorizationService.authenticate(token);
    return (await this.requireUser(user)).followerCount;
  }

  // The follower is the user who owns the token. Returns the followed user's updated counts.
  public async follow(token: string, userToFollow: UserDto): Promise<FollowCounts> {
    return this.changeFollow(token, userToFollow, 1, (follower, followee) =>
      this.followDAO.putFollow(follower, followee),
    );
  }

  public async unfollow(token: string, userToUnfollow: UserDto): Promise<FollowCounts> {
    return this.changeFollow(token, userToUnfollow, -1, (follower, followee) =>
      this.followDAO.deleteFollow(follower, followee),
    );
  }

  // Shared by follow and unfollow: writes the change, and only adjusts both
  // users' counts if something actually changed (following twice counts once).
  // Runs from the post-status queue (no auth token: the post was already checked).
  // Splits the author's current followers into jobs and queues one
  // update-feed message per job.
  public async queueFeedUpdates(status: StatusDto): Promise<void> {
    let lastFollower: string | null = null;
    let hasMore = true;
    while (hasMore) {
      const [followers, more]: DataPage<string> = await this.followDAO.getFollowerAliases(
        status.user.alias,
        FOLLOWER_READ_PAGE_SIZE,
        lastFollower,
      );
      if (followers.length > 0) {
        await this.statusQueueDAO.sendUpdateFeedMessages(status, splitIntoJobs(followers));
        lastFollower = followers[followers.length - 1];
      }
      hasMore = more && followers.length > 0;
    }
  }

  private async changeFollow(
    token: string,
    target: UserDto,
    countDelta: number,
    write: (followerAlias: string, followeeAlias: string) => Promise<boolean>,
  ): Promise<FollowCounts> {
    const currentAlias = await this.authorizationService.authenticate(token);
    const targetRecord = await this.requireUser(target);
    const targetAlias = targetRecord.user.alias;
    if (targetAlias === currentAlias) {
      throw badRequest("You cannot follow or unfollow yourself");
    }

    if (await write(currentAlias, targetAlias)) {
      await Promise.all([
        this.userDAO.adjustFollowCounts(targetAlias, countDelta, 0),
        this.userDAO.adjustFollowCounts(currentAlias, 0, countDelta),
      ]);
    }

    const updated = await this.requireUser(target);
    return [updated.followerCount, updated.followeeCount];
  }

  // Shared by the followers and followees pages: one page of aliases, then
  // one batch lookup for those users' details.
  private async loadUserPage(
    token: string,
    userAlias: string,
    pageSize: number,
    lastItem: UserDto | null,
    getAliases: (alias: string, pageSize: number, lastAlias: string | null) => Promise<DataPage<string>>,
  ): Promise<DataPage<UserDto>> {
    validatePageRequest(token, userAlias, pageSize);
    await this.authorizationService.authenticate(token);
    const [aliases, hasMore] = await getAliases(userAlias, pageSize, lastItem?.alias ?? null);
    const users = await this.userDAO.getUsers(aliases);
    return [users, hasMore];
  }

  private async requireUser(user: UserDto): Promise<UserRecord> {
    requireValue(user?.alias, "user");
    const record = await this.userDAO.getUser(user.alias);
    if (record === null) {
      throw badRequest(`User ${user.alias} does not exist`);
    }
    return record;
  }
}

function splitIntoJobs(aliases: string[]): string[][] {
  const jobs: string[][] = [];
  for (let start = 0; start < aliases.length; start += FOLLOWERS_PER_JOB) {
    jobs.push(aliases.slice(start, start + FOLLOWERS_PER_JOB));
  }
  return jobs;
}
