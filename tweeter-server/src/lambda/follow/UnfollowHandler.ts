// AI-assisted: see AI-ATTRIBUTION.md
import { FollowCountsResponse, UserRequest } from "tweeter-shared";
import { FollowService } from "../../model/service/FollowService";
import { runHandler } from "../HandlerUtil";

export const handler = async (request: UserRequest): Promise<FollowCountsResponse> => {
  return runHandler(async () => {
    const [followerCount, followeeCount] = await new FollowService().unfollow(
      request.token,
      request.user,
    );
    return { success: true, message: null, followerCount, followeeCount };
  });
};
