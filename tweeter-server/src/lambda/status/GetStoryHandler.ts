// AI-assisted: see AI-ATTRIBUTION.md
import { PagedItemRequest, PagedItemResponse, StatusDto } from "tweeter-shared";
import { StatusService } from "../../model/service/StatusService";
import { daoFactory } from "../DAOConfig";
import { runHandler } from "../HandlerUtil";

export const handler = async (
  request: PagedItemRequest<StatusDto>,
): Promise<PagedItemResponse<StatusDto>> => {
  return runHandler(async () => {
    const [items, hasMore] = await new StatusService(daoFactory).loadMoreStoryItems(
      request.token,
      request.userAlias,
      request.pageSize,
      request.lastItem,
    );
    return { success: true, message: null, items, hasMore };
  });
};
