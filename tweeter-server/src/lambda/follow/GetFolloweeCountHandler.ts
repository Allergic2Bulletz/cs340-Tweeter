// AI-assisted: see AI-ATTRIBUTION.md
import { CountResponse, UserRequest } from "tweeter-shared";
import { FollowService } from "../../model/service/FollowService";
import { daoFactory } from "../DAOConfig";
import { runHandler } from "../HandlerUtil";

export const handler = async (request: UserRequest): Promise<CountResponse> => {
  return runHandler(async () => {
    const count = await new FollowService(daoFactory).getFolloweeCount(request.token, request.user);
    return { success: true, message: null, count };
  });
};
