import { Presenter, View } from "./Presenter";
import type { AuthToken, User } from "tweeter-shared";
import { UserService } from "../model/service/UserService";

export const PAGE_SIZE = 10;

export interface PagedPresenterView<ItemType> extends View {
    addItems(newItems: ItemType[]): void;
    setDisplayedUser(searchUser: User): void;
}

export abstract class PagedPresenter<ItemType, ServiceType> extends Presenter<PagedPresenterView<ItemType>> {
    private _userService: UserService;
    private _itemService: ServiceType | null = null;
    private _lastItem: ItemType | null = null;
    private _hasMoreItems: boolean = true;

    public constructor(view: PagedPresenterView<ItemType>) {
        super(view);
        this._userService = new UserService();
        // This can only work because the overrides don't rely on subclass fields; because this runs before their own fields are initialized, if an override relied on a subclass field it would get undefined.
        // Also, this has a gotcha because trying to test the itemService createService, we will have already called and stored a real service
        // this._itemService = this.createService();
    }

    public reset() {
        this.lastItem = null;
        this.hasMoreItems = true;
    }

    public async loadMoreItems(authToken: AuthToken, userAlias: string) {
        await this.doFailureReportingOperation(
            async () => {
                const [newItems, hasMore] = await this.getMoreItems(authToken, userAlias, PAGE_SIZE, this.lastItem);

                this.hasMoreItems = hasMore;
                this.lastItem = newItems.length > 0 ? newItems[newItems.length - 1] : null;
                this.view.addItems(newItems);
            },
            `load more ${this.getItemDescription()}`
        );
    }

    public async updateDisplayedUser(
        authToken: AuthToken,
        newDisplayUser: string
    ) {
        await this.doFailureReportingOperation(async () => {
            const searchUser = await this.userService.getUser(authToken, newDisplayUser);
            if (searchUser) this.view.setDisplayedUser(searchUser);
        }, `update displayed user`);
    }

    protected abstract getMoreItems(
        authToken: AuthToken,
        userAlias: string,
        pageSize: number,
        lastItem: ItemType | null,
    ): Promise<[ItemType[], boolean]>;

    protected abstract getItemDescription(): string;

    protected abstract createService(): ServiceType;

    public get userService() {
        return this._userService;
    }
    public get itemService() {
        if (!this._itemService) {
            this._itemService = this.createService();
        }
        return this._itemService;
    }
    // No need for setters for services? Good after instantiation?

    public get lastItem(): ItemType | null {
        return this._lastItem;
    }
    public set lastItem(value: ItemType | null) {
        this._lastItem = value;
    }
    public get hasMoreItems(): boolean {
        return this._hasMoreItems;
    }
    public set hasMoreItems(value: boolean) {
        this._hasMoreItems = value;
    }
}
