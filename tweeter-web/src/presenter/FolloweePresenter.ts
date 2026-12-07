import { FollowService } from "../model/service/FollowService";
import type { AuthToken, User } from "tweeter-shared";
import { UserItemPresenter, UserItemView } from "./UserItemPresenter";

export class FolloweePresenter extends UserItemPresenter {
    private _followService: FollowService;

    constructor(view: UserItemView) {
        super(view);
        this._followService = new FollowService();
    }

    public get followService() {
        return this._followService;
    }

    protected getMoreItems(
        authToken: AuthToken,
        userAlias: string,
        pageSize: number,
        lastItem: User | null,
    ): Promise<[User[], boolean]> {
        return this.followService.loadMoreFollowees(authToken, userAlias, pageSize, lastItem);
    }
    protected getItemDescription(): string {
        return "followees";
    }
}
