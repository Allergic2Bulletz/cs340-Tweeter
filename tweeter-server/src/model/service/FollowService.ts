// AI-assisted: see AI-ATTRIBUTION.md
import { FakeData, User, UserDto } from "tweeter-shared";
import { badRequest } from "../../lambda/HandlerUtil";

export class FollowService {
  public async loadMoreFollowees(
    token: string,
    userAlias: string,
    pageSize: number,
    lastItem: UserDto | null,
  ): Promise<[UserDto[], boolean]> {
    this.validatePageRequest(userAlias, pageSize);
    // TODO: Replace with the result of calling the database
    return this.getFakeUserPage(lastItem, pageSize, userAlias);
  }

  private validatePageRequest(userAlias: string, pageSize: number): void {
    if (!userAlias) {
      throw badRequest("userAlias is required");
    }
    if (!pageSize || pageSize <= 0) {
      throw badRequest("pageSize must be a positive number");
    }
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
