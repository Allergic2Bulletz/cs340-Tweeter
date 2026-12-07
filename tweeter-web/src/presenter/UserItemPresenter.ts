import type { User } from "tweeter-shared";
import { UserService } from "../model/service/UserService";
import { FollowService } from "../model/service/FollowService";
import { PagePresenter, PageView } from "./PagePresenter";

// TODO - better to make callers supply the generic instead of hardcoding this?
export interface UserItemView extends PageView<User> {}

export abstract class UserItemPresenter extends PagePresenter<User, FollowService> {
    protected constructor(view: PageView<User>) {
        super(view);
    }

    protected serviceFactory(): FollowService {
        return new FollowService();
    }
}
