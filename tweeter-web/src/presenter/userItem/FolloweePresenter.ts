import type { AuthToken, User } from "tweeter-shared";
import { PagedUserItemPresenter, UserItemView } from "./PagedUserItemPresenter";

export class FolloweePresenter extends PagedUserItemPresenter {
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
