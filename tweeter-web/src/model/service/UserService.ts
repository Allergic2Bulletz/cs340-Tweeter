// AI-assisted: see AI-ATTRIBUTION.md
import type { AuthToken, User } from "tweeter-shared";
import { ServerFacade } from "../net/ServerFacade";

export class UserService {
    private serverFacade = new ServerFacade();

    public async getUser(authToken: AuthToken, alias: string): Promise<User | null> {
        return this.serverFacade.getUser({ token: authToken.token, alias });
    }

    public async logout(authToken: AuthToken): Promise<void> {
        await this.serverFacade.logout({ token: authToken.token });
    }

    public async login(alias: string, password: string): Promise<[User, AuthToken]> {
        return this.serverFacade.login({ alias, password });
    }

    public async register(
        firstName: string,
        lastName: string,
        alias: string,
        password: string,
        imageStringBase64: string,
        imageFileExtension: string,
    ): Promise<[User, AuthToken]> {
        return this.serverFacade.register({
            firstName,
            lastName,
            alias,
            password,
            userImageBytes: imageStringBase64,
            imageFileExtension,
        });
    }
}
