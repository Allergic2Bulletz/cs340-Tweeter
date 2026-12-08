import type { User } from "tweeter-shared";
import { FollowService } from "../../model/service/FollowService";
import { PagedPresenter, PagedPresenterView } from "../PagedPresenter";

// TODO - better to make callers supply the generic instead of hardcoding this?
export interface PagedUserItemPresenterView extends PagedPresenterView<User> {}

export abstract class PagedUserItemPresenter extends PagedPresenter<User, FollowService> {
    protected constructor(view: PagedPresenterView<User>) {
        super(view);
    }

    protected serviceFactory(): FollowService {
        return new FollowService();
    }
}
