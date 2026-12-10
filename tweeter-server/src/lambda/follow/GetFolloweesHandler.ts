// AI-assisted: see AI-ATTRIBUTION.md
import { PagedItemRequest, PagedItemResponse, UserDto } from "tweeter-shared";
import { FollowService } from "../../model/service/FollowService";
import { daoFactory } from "../DAOConfig";
import { runHandler } from "../HandlerUtil";

export const handler = async (
  request: PagedItemRequest<UserDto>,
): Promise<PagedItemResponse<UserDto>> => {
  return runHandler(async () => {
    const [items, hasMore] = await new FollowService(daoFactory).loadMoreFollowees(
      request.token,
      request.userAlias,
      request.pageSize,
      request.lastItem,
    );
    return { success: true, message: null, items, hasMore };
  });
};
