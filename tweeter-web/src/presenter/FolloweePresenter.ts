import { FollowService } from "../model/service/FollowService";
import type { AuthToken, User } from "tweeter-shared";
import { UserItemPresenter, UserItemView } from "./UserItemPresenter";

export class FolloweePresenter extends UserItemPresenter {
    constructor(view: UserItemView) {
        super(view);
    }

    protected getMoreItems(
        authToken: AuthToken,
        userAlias: string,
        pageSize: number,
        lastItem: User | null,
    ): Promise<[User[], boolean]> {
        return this.itemService.loadMoreFollowees(authToken, userAlias, pageSize, lastItem);
    }
    protected getItemDescription(): string {
        return "followees";
    }
}
