import { FollowService } from "../model/service/FollowService";
import type { AuthToken } from "tweeter-shared";
import { UserItemPresenter, UserItemView } from "./UserItemPresenter";

export const PAGE_SIZE = 10;

export class FollowerPresenter extends UserItemPresenter {
    private _followService: FollowService;

    constructor(view: UserItemView) {
        super(view);
        this._followService = new FollowService();
    }

    public async loadMoreItems(authToken: AuthToken, userAlias: string) {
        try {
            const [newItems, hasMore] = await this.followService.loadMoreFollowers(
                authToken,
                userAlias,
                PAGE_SIZE,
                this.lastItem,
            );

            this.hasMoreItems = hasMore;
            this.lastItem = newItems.length > 0 ? newItems[newItems.length - 1] : null;
            this.view.addItems(newItems);
        } catch (error) {
            this.view.displayErrorMessage(`Failed to load followers because of exception: ${error}`);
        }
    }

    public get followService() {
        return this._followService;
    }
}
