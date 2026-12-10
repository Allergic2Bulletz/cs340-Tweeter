// AI-assisted: see AI-ATTRIBUTION.md
import { IsFollowerRequest, IsFollowerResponse } from "tweeter-shared";
import { FollowService } from "../../model/service/FollowService";
import { daoFactory } from "../DAOConfig";
import { runHandler } from "../HandlerUtil";

export const handler = async (request: IsFollowerRequest): Promise<IsFollowerResponse> => {
  return runHandler(async () => {
    const isFollower = await new FollowService(daoFactory).getIsFollowerStatus(
      request.token,
      request.user,
      request.selectedUser,
    );
    return { success: true, message: null, isFollower };
  });
};
