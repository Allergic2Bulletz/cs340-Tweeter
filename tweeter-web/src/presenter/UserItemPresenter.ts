import type { AuthToken, User } from "tweeter-shared";
import { UserService } from "../model/service/UserService";
import type { View } from "./Presenter";

export interface UserItemView extends View {
    addItems(newItems: User[]): void;
}
export abstract class UserItemPresenter<UserItemView> {
    private _view: UserItemView;
    private _lastItem: User | null = null;
    private _userService: UserService;

    private _hasMoreItems: boolean = true;

    protected constructor(view: UserItemView) {
        this._view = view;
        this._userService = new UserService();
    }

    public reset() {
        this._lastItem = null;
        this._hasMoreItems = true;
    }

    public async getUser(authToken: AuthToken, alias: string): Promise<User | null> {
        return this.userService.getUser(authToken, alias);
    }

    public abstract loadMoreItems(authToken: AuthToken, userAlias: string): void;

    public get userService() {
        return this._userService;
    }
    protected get view() {
        return this._view;
    }
    protected get lastItem(): User | null {
        return this._lastItem;
    }
    protected set lastItem(value: User | null) {
        this._lastItem = value;
    }
    public get hasMoreItems(): boolean {
        return this._hasMoreItems;
    }
    protected set hasMoreItems(value: boolean) {
        this._hasMoreItems = value;
    }
}
