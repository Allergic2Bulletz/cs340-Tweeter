// AI-assisted: see AI-ATTRIBUTION.md
import { StatusDto } from "tweeter-shared";
import { DAOFactory } from "../dao/DAOFactory";
import { DataPage } from "../dao/DataPage";
import { StatusQueueDAO } from "../dao/StatusQueueDAO";
import { StoryDAO } from "../dao/StoryDAO";
import { UserDAO } from "../dao/UserDAO";
import { AuthorizationService } from "./AuthorizationService";
import { badRequest, requireValue, unauthorized, validatePageRequest } from "./ServiceErrors";

// A user's own statuses: reading their story and posting new statuses.
export class StoryService {
  private readonly storyDAO: StoryDAO;
  private readonly statusQueueDAO: StatusQueueDAO;
  private readonly userDAO: UserDAO;
  private readonly authorizationService: AuthorizationService;

  public constructor(daoFactory: DAOFactory) {
    this.storyDAO = daoFactory.createStoryDAO();
    this.statusQueueDAO = daoFactory.createStatusQueueDAO();
    this.userDAO = daoFactory.createUserDAO();
    this.authorizationService = new AuthorizationService(daoFactory);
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

  // Writes the status to the author's story and queues it for the followers'
  // feeds, then returns: the feeds are updated in the background
  // (FollowService.queueFeedUpdates, then FeedService.updateFeeds).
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
    await this.statusQueueDAO.sendPostStatusMessage(status);
  }
}
