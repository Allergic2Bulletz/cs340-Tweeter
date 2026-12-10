// AI-assisted: see AI-ATTRIBUTION.md
import { PostStatusRequest, TweeterResponse } from "tweeter-shared";
import { StoryService } from "../../model/service/StoryService";
import { daoFactory } from "../DAOConfig";
import { runHandler } from "../HandlerUtil";

export const handler = async (request: PostStatusRequest): Promise<TweeterResponse> => {
  return runHandler(async () => {
    await new StoryService(daoFactory).postStatus(request.token, request.newStatus);
    return { success: true, message: null };
  });
};
