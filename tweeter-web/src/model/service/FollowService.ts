// AI-assisted: see AI-ATTRIBUTION.md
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
        return this.serverFacade.getIsFollowerStatus({
            token: authToken.token,
            user: user.toDto(),
            selectedUser: selectedUser.toDto(),
        });
    }

    public async getFolloweeCount(authToken: AuthToken, user: User): Promise<number> {
        return this.serverFacade.getFolloweeCount({ token: authToken.token, user: user.toDto() });
    }

    public async getFollowerCount(authToken: AuthToken, user: User): Promise<number> {
        return this.serverFacade.getFollowerCount({ token: authToken.token, user: user.toDto() });
    }

    public async follow(
        authToken: AuthToken,
        userToFollow: User,
    ): Promise<[followerCount: number, followeeCount: number]> {
        return this.serverFacade.follow({ token: authToken.token, user: userToFollow.toDto() });
    }

    public async unfollow(
        authToken: AuthToken,
        userToUnfollow: User,
    ): Promise<[followerCount: number, followeeCount: number]> {
        return this.serverFacade.unfollow({ token: authToken.token, user: userToUnfollow.toDto() });
    }
}
