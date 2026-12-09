// AI-assisted: see AI-ATTRIBUTION.md
import { FakeData, User, UserDto } from "tweeter-shared";
import { validatePageRequest } from "./ServiceErrors";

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
