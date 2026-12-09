// AI-assisted: see AI-ATTRIBUTION.md
import { FakeData, Status, StatusDto } from "tweeter-shared";
import { requireToken, requireValue, validatePageRequest } from "./ServiceErrors";

export class StatusService {
  public async loadMoreFeedItems(
    token: string,
    userAlias: string,
    pageSize: number,
    lastItem: StatusDto | null,
  ): Promise<[StatusDto[], boolean]> {
    validatePageRequest(token, userAlias, pageSize);
    // TODO: Replace with the result of calling the database
    return this.getFakeStatusPage(lastItem, pageSize);
  }

  public async loadMoreStoryItems(
    token: string,
    userAlias: string,
    pageSize: number,
    lastItem: StatusDto | null,
  ): Promise<[StatusDto[], boolean]> {
    validatePageRequest(token, userAlias, pageSize);
    // TODO: Replace with the result of calling the database
    return this.getFakeStatusPage(lastItem, pageSize);
  }

  // M4A: the author must match the user who owns the token.
  public async postStatus(token: string, newStatus: StatusDto): Promise<void> {
    requireToken(token);
    requireValue(newStatus?.post, "newStatus.post");
    requireValue(newStatus?.user?.alias, "newStatus.user");
    // TODO: Write the status to the database
  }

  private async getFakeStatusPage(
    lastItem: StatusDto | null,
    pageSize: number,
  ): Promise<[StatusDto[], boolean]> {
    const [items, hasMore] = FakeData.instance.getPageOfStatuses(
      Status.fromDto(lastItem),
      pageSize,
    );
    return [items.map((status) => status.toDto()), hasMore];
  }
}
