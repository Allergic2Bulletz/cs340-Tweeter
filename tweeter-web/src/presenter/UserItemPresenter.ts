import type { AuthToken, User } from "tweeter-shared";
import { UserService } from "../model/service/UserService";
import { View, Presenter } from "./Presenter";

export const PAGE_SIZE = 10;

export interface UserItemView extends View {
    addItems(newItems: User[]): void;
}

export abstract class UserItemPresenter extends Presenter<UserItemView> {
    private _lastItem: User | null = null;
    private _userService: UserService;

    private _hasMoreItems: boolean = true;

    protected constructor(view: UserItemView) {
        super(view);
        this._userService = new UserService();
    }

    public reset() {
        this._lastItem = null;
        this._hasMoreItems = true;
    }

    public async getUser(authToken: AuthToken, alias: string): Promise<User | null> {
        return this.userService.getUser(authToken, alias);
    }

    public get userService() {
        return this._userService;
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

    public async loadMoreItems(authToken: AuthToken, userAlias: string) {
        try {
            const [newItems, hasMore] = await this.getMoreItems(authToken, userAlias, PAGE_SIZE, this.lastItem);

            this.hasMoreItems = hasMore;
            this.lastItem = newItems.length > 0 ? newItems[newItems.length - 1] : null;
            this.view.addItems(newItems);
        } catch (error) {
            this.view.displayErrorMessage(`Failed to load ${this.getItemDescription()} because of exception: ${error}`);
        }
    }

    protected abstract getMoreItems(
        authToken: AuthToken,
        userAlias: string,
        pageSize: number,
        lastItem: User | null,
    ): Promise<[User[], boolean]>;

    protected abstract getItemDescription(): string;
}
