// AI-assisted: see AI-ATTRIBUTION.md
import { AuthenticatedRequest, TweeterResponse } from "tweeter-shared";
import { UserService } from "../../model/service/UserService";
import { daoFactory } from "../DAOConfig";
import { runHandler } from "../HandlerUtil";

export const handler = async (request: AuthenticatedRequest): Promise<TweeterResponse> => {
  return runHandler(async () => {
    await new UserService(daoFactory).logout(request.token);
    return { success: true, message: null };
  });
};
