import { Presenter, View } from "./Presenter";
import type { AuthToken, User } from "tweeter-shared";
import { UserService } from "../model/service/UserService";

export const PAGE_SIZE = 10;

export interface PageView<ItemType> extends View {
    addItems(newItems: ItemType[]): void;
    displayErrorMessage: (message: string) => void;
}

export abstract class PagePresenter<ItemType, ServiceType> extends Presenter<PageView<ItemType>> {
    private _userService: UserService;
    private _itemService: ServiceType;
    private _lastItem: ItemType | null = null;
    private _hasMoreItems: boolean = true;

    public constructor(view: PageView<ItemType>) {
        super(view);
        this._userService = new UserService();
        this._itemService = this.serviceFactory(); // Can't instantiate generic so use factory
    }

    public reset() {
        this.lastItem = null;
        this.hasMoreItems = true;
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

    public async getUser(authToken: AuthToken, alias: string): Promise<User | null> {
        return this.userService.getUser(authToken, alias);
    }

    protected abstract getMoreItems(
        authToken: AuthToken,
        userAlias: string,
        pageSize: number,
        lastItem: ItemType | null,
    ): Promise<[ItemType[], boolean]>;

    protected abstract getItemDescription(): string;

    protected abstract serviceFactory(): ServiceType;

    public get userService() {
        return this._userService;
    }
    public get itemService() {
        return this._itemService;
    }
    // No need for setters for services? Good after instantiation?

    protected get lastItem(): ItemType | null {
        return this._lastItem;
    }
    protected set lastItem(value: ItemType | null) {
        this._lastItem = value;
    }
    public get hasMoreItems(): boolean {
        return this._hasMoreItems;
    }
    protected set hasMoreItems(value: boolean) {
        this._hasMoreItems = value;
    }
}
