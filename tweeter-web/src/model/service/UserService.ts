import { AuthToken, FakeData, User } from "tweeter-shared";

export class UserService {
    public async getUser(authToken: AuthToken, alias: string): Promise<User | null> {
        // TODO: Replace with the result of calling server
        return FakeData.instance.findUserByAlias(alias);
    }

    public async logout(authToken: AuthToken): Promise<void> {
        // TODO: Replace with the result of calling server
        return new Promise((resolve) => setTimeout(resolve, 1000));
    }
}
