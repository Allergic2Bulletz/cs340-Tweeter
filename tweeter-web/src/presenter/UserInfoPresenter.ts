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
        try {
            if (currentUser.equals(displayedUser)) {
                this.view.setIsFollower(false);
            } else {
                this.view.setIsFollower(
                    await this.followService.getIsFollowerStatus(authToken, currentUser, displayedUser),
                );
            }
        } catch (error) {
            this.view.displayErrorMessage(`Failed to determine follower status because of exception: ${error}`);
        }
    }

    public async loadFolloweeCount(authToken: AuthToken, displayedUser: User) {
        try {
            this.view.setFolloweeCount(await this.followService.getFolloweeCount(authToken, displayedUser));
        } catch (error) {
            this.view.displayErrorMessage(`Failed to get followees count because of exception: ${error}`);
        }
    }

    public async loadFollowerCount(authToken: AuthToken, displayedUser: User) {
        try {
            this.view.setFollowerCount(await this.followService.getFollowerCount(authToken, displayedUser));
        } catch (error) {
            this.view.displayErrorMessage(`Failed to get followers count because of exception: ${error}`);
        }
    }

    public async followDisplayedUser(authToken: AuthToken, displayedUser: User) {
        try {
            this.view.setIsLoading(true);
            this.view.displayInfoMessage(`Following ${displayedUser.name}...`, 0);

            const [followerCount, followeeCount] = await this.followService.follow(authToken, displayedUser);

            this.view.setIsFollower(true);
            this.view.setFollowerCount(followerCount);
            this.view.setFolloweeCount(followeeCount);
        } catch (error) {
            this.view.displayErrorMessage(`Failed to follow user because of exception: ${error}`);
        } finally {
            this.view.deleteLastMessage();
            this.view.setIsLoading(false);
        }
    }

    public async unfollowDisplayedUser(authToken: AuthToken, displayedUser: User) {
        try {
            this.view.setIsLoading(true);
            this.view.displayInfoMessage(`Unfollowing ${displayedUser.name}...`, 0);

            const [followerCount, followeeCount] = await this.followService.unfollow(authToken, displayedUser);

            this.view.setIsFollower(false);
            this.view.setFollowerCount(followerCount);
            this.view.setFolloweeCount(followeeCount);
        } catch (error) {
            this.view.displayErrorMessage(`Failed to unfollow user because of exception: ${error}`);
        } finally {
            this.view.deleteLastMessage();
            this.view.setIsLoading(false);
        }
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
