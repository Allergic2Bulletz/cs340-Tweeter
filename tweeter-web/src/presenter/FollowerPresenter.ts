import { FollowService } from "../model/service/FollowService";
import type { AuthToken, User } from "tweeter-shared";
import { UserItemPresenter, UserItemView } from "./UserItemPresenter";

export class FollowerPresenter extends UserItemPresenter {
    constructor(view: UserItemView) {
        super(view);
    }

    // TODO - Could this theroetically be moved all the way up to PagePresenter as long as we could define which endpoint to call lol?
    // "itemService.<endpointFunc>(args)"
    protected getMoreItems(
        authToken: AuthToken,
        userAlias: string,
        pageSize: number,
        lastItem: User | null,
    ): Promise<[User[], boolean]> {
        return this.itemService.loadMoreFollowers(authToken, userAlias, pageSize, lastItem);
    }

    protected getItemDescription(): string {
        return "followers";
    }
}
