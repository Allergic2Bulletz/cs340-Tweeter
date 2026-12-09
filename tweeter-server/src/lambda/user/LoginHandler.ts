// AI-assisted: see AI-ATTRIBUTION.md
import { AuthResponse, LoginRequest } from "tweeter-shared";
import { UserService } from "../../model/service/UserService";
import { runHandler } from "../HandlerUtil";

export const handler = async (request: LoginRequest): Promise<AuthResponse> => {
  return runHandler(async () => {
    const [user, token] = await new UserService().login(request.alias, request.password);
    return { success: true, message: null, user, token };
  });
};
