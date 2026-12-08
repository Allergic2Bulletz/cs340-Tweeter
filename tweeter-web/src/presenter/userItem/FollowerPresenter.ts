import type { AuthToken, User } from "tweeter-shared";
import { PagedUserItemPresenter } from "./PagedUserItemPresenter";
import { PagedPresenterView } from "../PagedPresenter";

export class FollowerPresenter extends PagedUserItemPresenter {
    constructor(view: PagedPresenterView<User>) {
        super(view);
    }

    // TODO - Could this theroetically be moved all the way up to PagedPresenter as long as we could define which endpoint to call lol?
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
