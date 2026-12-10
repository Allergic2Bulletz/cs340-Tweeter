// AI-assisted: see AI-ATTRIBUTION.md
import { StatusDto } from "tweeter-shared";
import { DAOFactory } from "../dao/DAOFactory";
import { DataPage } from "../dao/DataPage";
import { FeedDAO } from "../dao/FeedDAO";
import { AuthorizationService } from "./AuthorizationService";
import { validatePageRequest } from "./ServiceErrors";

// Users' feeds: the statuses posted by the people they follow.
export class FeedService {
  private readonly feedDAO: FeedDAO;
  private readonly authorizationService: AuthorizationService;

  public constructor(daoFactory: DAOFactory) {
    this.feedDAO = daoFactory.createFeedDAO();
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

  // Runs from the update-feed queue: one job's worth of feed writes.
  // Rewriting an item that's already there is harmless, so a retried job is safe.
  public async updateFeeds(status: StatusDto, followerAliases: string[]): Promise<void> {
    await this.feedDAO.putFeedItems(followerAliases, status);
  }
}
