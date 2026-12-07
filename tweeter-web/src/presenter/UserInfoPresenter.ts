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

    public get followService(): FollowService {
        return this._followService;
    }
}
