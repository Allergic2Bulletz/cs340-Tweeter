// AI-assisted: see AI-ATTRIBUTION.md
import { StatusDto } from "tweeter-shared";
import { DAOFactory } from "../dao/DAOFactory";
import { DataPage } from "../dao/DataPage";
import { FeedDAO } from "../dao/FeedDAO";
import { FollowDAO } from "../dao/FollowDAO";
import { StoryDAO } from "../dao/StoryDAO";
import { UserDAO } from "../dao/UserDAO";
import { AuthorizationService } from "./AuthorizationService";
import { badRequest, requireValue, unauthorized, validatePageRequest } from "./ServiceErrors";

// How many followers to read per page while copying a new status into feeds.
const FAN_OUT_PAGE_SIZE = 100;

export class StatusService {
  private readonly storyDAO: StoryDAO;
  private readonly feedDAO: FeedDAO;
  private readonly followDAO: FollowDAO;
  private readonly userDAO: UserDAO;
  private readonly authorizationService: AuthorizationService;

  public constructor(daoFactory: DAOFactory) {
    this.storyDAO = daoFactory.createStoryDAO();
    this.feedDAO = daoFactory.createFeedDAO();
    this.followDAO = daoFactory.createFollowDAO();
    this.userDAO = daoFactory.createUserDAO();
    this.authorizationService = new AuthorizationService(daoFactory);
  }

  // Feed items already carry their author's details (copied when the status was posted).
  public async loadMoreFeedItems(
    token: string,
    userAlias: string,
    pageSize: number,
    lastItem: StatusDto | null,
  ): Promise<DataPage<StatusDto>> {
    validatePageRequest(token, userAlias, pageSize);
    await this.authorizationService.authenticate(token);
    return this.feedDAO.getFeedPage(userAlias, pageSize, lastItem);
  }

  // Every status in a story has the same author, looked up once per page.
  public async loadMoreStoryItems(
    token: string,
    userAlias: string,
    pageSize: number,
    lastItem: StatusDto | null,
  ): Promise<DataPage<StatusDto>> {
    validatePageRequest(token, userAlias, pageSize);
    await this.authorizationService.authenticate(token);

    const author = await this.userDAO.getUser(userAlias);
    if (author === null) {
      throw badRequest(`User ${userAlias} does not exist`);
    }
    const [items, hasMore] = await this.storyDAO.getStoryPage(
      userAlias,
      pageSize,
      lastItem?.timestamp ?? null,
    );
    return [items.map((item) => ({ ...item, user: author.user })), hasMore];
  }

  // Writes the status to the author's story, then to the feed of everyone who
  // follows the author now. (M4B moves the feed writes onto SQS queues.)
  public async postStatus(token: string, newStatus: StatusDto): Promise<void> {
    const currentAlias = await this.authorizationService.authenticate(token);
    requireValue(newStatus?.post, "newStatus.post");
    requireValue(newStatus?.user?.alias, "newStatus.user");
    if (typeof newStatus.timestamp !== "number") {
      throw badRequest("newStatus.timestamp must be a number");
    }
    if (newStatus.user.alias !== currentAlias) {
      throw unauthorized("You can only post statuses as yourself");
    }

    // Use the stored user, not the client's copy, for the details copied into feeds.
    const author = await this.userDAO.getUser(currentAlias);
    if (author === null) {
      throw badRequest(`User ${currentAlias} does not exist`);
    }
    const status: StatusDto = { post: newStatus.post, user: author.user, timestamp: newStatus.timestamp };

    await this.storyDAO.putStatus(status);
    await this.addToFollowerFeeds(status);
  }

  private async addToFollowerFeeds(status: StatusDto): Promise<void> {
    let lastFollower: string | null = null;
    let hasMore = true;
    while (hasMore) {
      const [followers, more]: DataPage<string> = await this.followDAO.getFollowerAliases(
        status.user.alias,
        FAN_OUT_PAGE_SIZE,
        lastFollower,
      );
      if (followers.length > 0) {
        await this.feedDAO.putFeedItems(followers, status);
        lastFollower = followers[followers.length - 1];
      }
      hasMore = more && followers.length > 0;
    }
  }
}
