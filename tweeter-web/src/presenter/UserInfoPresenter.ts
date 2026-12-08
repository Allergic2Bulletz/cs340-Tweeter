import type { AuthToken, User } from "tweeter-shared";
import { FollowService } from "../model/service/FollowService";
import { MessageView, Presenter } from "./Presenter";

export interface UserInfoView extends MessageView {
    setIsFollower(isFollower: boolean): void;
    setFolloweeCount(count: number): void;
    setFollowerCount(count: number): void;
    setIsLoading(isLoading: boolean): void;
    setDisplayedUser(user: User): void;
    navigate(url: string): void;
}

export class UserInfoPresenter extends Presenter<UserInfoView> {
    private _followService: FollowService;

    public constructor(view: UserInfoView) {
        super(view);
        this._followService = new FollowService();
    }

    protected get followService(): FollowService {
        return this._followService;
    }

    public async loadIsFollowerStatus(authToken: AuthToken, currentUser: User, displayedUser: User) {
        await this.doFailureReportingOperation(async () => {
            if (currentUser.equals(displayedUser)) {
                this.view.setIsFollower(false);
            } else {
                this.view.setIsFollower(
                    await this.followService.getIsFollowerStatus(authToken, currentUser, displayedUser),
                );
            }
        },
        "determine follower status"
        );
    }

    public async loadFolloweeCount(authToken: AuthToken, displayedUser: User) {
        await this.doFailureReportingOperation( async () => {
            this.view.setFolloweeCount(await this.followService.getFolloweeCount(authToken, displayedUser));
        }, "get followees count")
    }

    public async loadFollowerCount(authToken: AuthToken, displayedUser: User) {
        await this.doFailureReportingOperation(async () => {
            this.view.setFollowerCount(await this.followService.getFollowerCount(authToken, displayedUser))
        }, "get followers count")
    }

    public async followDisplayedUser(authToken: AuthToken, displayedUser: User) {
        await this.changeFollowStatus(
            authToken,
            displayedUser,
            "Following",
            "follow user",
            (token, user) => this.followService.follow(token, user), //note - arrow func or bind method, or else `this` detaches. Compare to :: java method ref operator
            true,
        );
    }

    public async unfollowDisplayedUser(authToken: AuthToken, displayedUser: User) {
        await this.changeFollowStatus(
            authToken,
            displayedUser,
            "Unfollowing",
            "unfollow user",
            (token, user) => this.followService.unfollow(token, user),
            false,
        );
    }

    private async changeFollowStatus(
        authToken: AuthToken,
        displayedUser: User,
        followAction: string,
        description: string,
        serviceOperation: (authToken: AuthToken, user: User) => Promise<[number, number]>,
        isFollowerAfter: boolean,
    ) {
        await this.doFailureReportingOperation(async () => {
            this.view.setIsLoading(true);
            this.view.displayInfoMessage(`${followAction} ${displayedUser.name}...`, 0);

            const [followerCount, followeeCount] = await serviceOperation(authToken, displayedUser);

            this.view.setIsFollower(isFollowerAfter);
            this.view.setFollowerCount(followerCount);
            this.view.setFolloweeCount(followeeCount);
        }, description, () => {
            this.view.clearLastInfoMessage();
            this.view.setIsLoading(false);
        });
    }

    public switchToLoggedInUser(currentUser: User, pathname: string) {
        this.view.setDisplayedUser(currentUser);
        this.view.navigate(`${this.getBaseUrl(pathname)}/${currentUser.alias}`);
    }

    // the starter fell back to "/", which should produce "//@alias".
    private getBaseUrl(pathname: string): string {
        const segments = pathname.split("/@"); // get ["/followees", "alice"] for "/followees/@alice"
        return segments.length > 1 ? segments[0] : "/feed"; // Get the first part if there is one, otherwise default to /feed
    }
}
