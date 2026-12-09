// AI-assisted: see AI-ATTRIBUTION.md
import { FakeData } from "tweeter-shared";
import type { AuthToken, User } from "tweeter-shared";
import { ServerFacade } from "../net/ServerFacade";

export class FollowService {
    private serverFacade = new ServerFacade();

    public async loadMoreFollowers(
        authToken: AuthToken,
        userAlias: string,
        pageSize: number,
        lastFollower: User | null,
    ): Promise<[User[], boolean]> {
        return this.serverFacade.getMoreFollowers({
            token: authToken.token,
            userAlias,
            pageSize,
            lastItem: lastFollower?.toDto() ?? null,
        });
    }

    public async loadMoreFollowees(
        authToken: AuthToken,
        userAlias: string,
        pageSize: number,
        lastFollowee: User | null,
    ): Promise<[User[], boolean]> {
        return this.serverFacade.getMoreFollowees({
            token: authToken.token,
            userAlias,
            pageSize,
            lastItem: lastFollowee?.toDto() ?? null,
        });
    }

    public async getIsFollowerStatus(authToken: AuthToken, user: User, selectedUser: User): Promise<boolean> {
        // TODO: Replace with the result of calling server
        return FakeData.instance.isFollower();
    }

    public async getFolloweeCount(authToken: AuthToken, user: User): Promise<number> {
        // TODO: Replace with the result of calling server
        return FakeData.instance.getFolloweeCount(user.alias);
    }

    public async getFollowerCount(authToken: AuthToken, user: User): Promise<number> {
        // TODO: Replace with the result of calling server
        return FakeData.instance.getFollowerCount(user.alias);
    }

    public async follow(
        authToken: AuthToken,
        userToFollow: User,
    ): Promise<[followerCount: number, followeeCount: number]> {
        // TODO: Replace with the result of calling server
        await new Promise((f) => setTimeout(f, 2000));

        const followerCount = await this.getFollowerCount(authToken, userToFollow);
        const followeeCount = await this.getFolloweeCount(authToken, userToFollow);

        return [followerCount, followeeCount];
    }

    public async unfollow(
        authToken: AuthToken,
        userToUnfollow: User,
    ): Promise<[followerCount: number, followeeCount: number]> {
        // TODO: Replace with the result of calling server
        await new Promise((f) => setTimeout(f, 2000));

        const followerCount = await this.getFollowerCount(authToken, userToUnfollow);
        const followeeCount = await this.getFolloweeCount(authToken, userToUnfollow);

        return [followerCount, followeeCount];
    }
}
