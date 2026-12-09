// AI-assisted: see AI-ATTRIBUTION.md
import { FakeData, UserDto } from "tweeter-shared";
import { requireToken, requireValue, unauthorized } from "./ServiceErrors";

export class UserService {
  public async getUser(token: string, alias: string): Promise<UserDto | null> {
    requireToken(token);
    requireValue(alias, "alias");
    // TODO: Replace with the result of calling the database
    return FakeData.instance.findUserByAlias(alias)?.toDto() ?? null;
  }

  // Returns the signed-in user and a new auth token.
  public async login(alias: string, password: string): Promise<[UserDto, string]> {
    requireValue(alias, "alias");
    requireValue(password, "password");
    // TODO: Check the alias and password against the database
    return this.getFakeSession("Invalid alias or password");
  }

  // Returns the new user and an auth token. The image arrives base64-encoded;
  // in M4A it will be decoded and uploaded to S3.
  public async register(
    firstName: string,
    lastName: string,
    alias: string,
    password: string,
    userImageBytes: string,
    imageFileExtension: string,
  ): Promise<[UserDto, string]> {
    requireValue(firstName, "firstName");
    requireValue(lastName, "lastName");
    requireValue(alias, "alias");
    requireValue(password, "password");
    requireValue(userImageBytes, "userImageBytes");
    requireValue(imageFileExtension, "imageFileExtension");
    // TODO: Store the user and image, and create an auth token
    return this.getFakeSession("Invalid registration");
  }

  public async logout(token: string): Promise<void> {
    requireToken(token);
    // TODO: Delete the auth token from the database
  }

  private getFakeSession(failureMessage: string): [UserDto, string] {
    const user = FakeData.instance.firstUser;
    if (user === null) {
      throw unauthorized(failureMessage);
    }
    return [user.toDto(), FakeData.instance.authToken.token];
  }
}
