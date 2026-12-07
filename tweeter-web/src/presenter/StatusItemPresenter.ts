import { Status } from "tweeter-shared";
import type { AuthToken, User } from "tweeter-shared";
import { UserService } from "../model/service/UserService";
import { View, Presenter } from "./Presenter";
import { StatusService } from "../model/service/StatusService";

const PAGE_SIZE = 10;

export interface StatusItemView extends View {
    addItems(items: Status[]): void;
}

export class StatusItemPresenter extends Presenter<StatusItemView> {
    private _hasMoreItems: boolean = true;
    private _lastItem: Status | null = null;
    private _statusService: StatusService;
    private _userService: UserService;

    public constructor(view: StatusItemView) {
        super(view);
        this._statusService = new StatusService();
        this._userService = new UserService();
    }

    public reset() {
        this.lastItem = null;
        this.hasMoreItems = true;
    }

    public async loadMoreItems(authToken: AuthToken, userAlias: string, lastItem: Status | null) {
        // For <target user>, /story wants THEIR statuses, and /feed wants statuses of users they follow
        try {
            const [newItems, hasMore] = await this.statusService.loadMoreStatusItems(
                authToken,
                userAlias,
                PAGE_SIZE,
                lastItem,
            );

            this.hasMoreItems = hasMore;
            this.lastItem = newItems.length > 0 ? newItems[newItems.length - 1] : null;
            this.view.addItems(newItems);
        } catch (error) {
            this.view.displayErrorMessage(`Failed to load status items because of exception: ${error}`);
        }
    }

    public getUser(authToken: AuthToken, alias: string): User | PromiseLike<User | null> | null {
        return this.userService.getUser(authToken, alias);
    }

    public get statusService(): StatusService {
        return this._statusService;
    }
    public set statusService(value: StatusService) {
        this._statusService = value;
    }
    public get userService(): UserService {
        return this._userService;
    }
    public set userService(value: UserService) {
        this._userService = value;
    }
    public get hasMoreItems(): boolean {
        return this._hasMoreItems;
    }
    public set hasMoreItems(value: boolean) {
        this._hasMoreItems = value;
    }

    public get lastItem(): Status | null {
        return this._lastItem;
    }
    public set lastItem(value: Status | null) {
        this._lastItem = value;
    }
}
