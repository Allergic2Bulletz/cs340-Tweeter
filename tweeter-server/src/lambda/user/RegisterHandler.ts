// AI-assisted: see AI-ATTRIBUTION.md
import { AuthResponse, RegisterRequest } from "tweeter-shared";
import { UserService } from "../../model/service/UserService";
import { daoFactory } from "../DAOConfig";
import { runHandler } from "../HandlerUtil";

export const handler = async (request: RegisterRequest): Promise<AuthResponse> => {
  return runHandler(async () => {
    const [user, token] = await new UserService(daoFactory).register(
      request.firstName,
      request.lastName,
      request.alias,
      request.password,
      request.userImageBytes,
      request.imageFileExtension,
    );
    return { success: true, message: null, user, token };
  });
};
