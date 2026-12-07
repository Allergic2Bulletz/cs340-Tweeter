import type { AuthToken, User } from "tweeter-shared";
import { UserService } from "../model/service/UserService";
import { View, Presenter } from "./Presenter";
import { PagePresenter, PageView } from "./PagePresenter";

// TODO - better to make callers supply the generic instead of hardcoding this?
export interface UserItemView extends PageView<User> {}

export abstract class UserItemPresenter extends PagePresenter<User, UserService> {
    protected constructor(view: PageView<User>) {
        super(view);
    }

    protected serviceFactory(): UserService {
        return new UserService();
    }
}
