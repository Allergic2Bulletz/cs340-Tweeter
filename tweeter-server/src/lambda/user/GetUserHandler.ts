// AI-assisted: see AI-ATTRIBUTION.md
import { GetUserRequest, GetUserResponse } from "tweeter-shared";
import { UserService } from "../../model/service/UserService";
import { runHandler } from "../HandlerUtil";

export const handler = async (request: GetUserRequest): Promise<GetUserResponse> => {
  return runHandler(async () => {
    const user = await new UserService().getUser(request.token, request.alias);
    return { success: true, message: null, user };
  });
};
