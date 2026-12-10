// AI-assisted: see AI-ATTRIBUTION.md
import { PostStatusRequest, TweeterResponse } from "tweeter-shared";
import { StatusService } from "../../model/service/StatusService";
import { daoFactory } from "../DAOConfig";
import { runHandler } from "../HandlerUtil";

export const handler = async (request: PostStatusRequest): Promise<TweeterResponse> => {
  return runHandler(async () => {
    await new StatusService(daoFactory).postStatus(request.token, request.newStatus);
    return { success: true, message: null };
  });
};
