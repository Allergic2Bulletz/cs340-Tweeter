// AI-assisted: see AI-ATTRIBUTION.md
import { AuthenticatedRequest, TweeterResponse } from "tweeter-shared";
import { UserService } from "../../model/service/UserService";
import { runHandler } from "../HandlerUtil";

export const handler = async (request: AuthenticatedRequest): Promise<TweeterResponse> => {
  return runHandler(async () => {
    await new UserService().logout(request.token);
    return { success: true, message: null };
  });
};
