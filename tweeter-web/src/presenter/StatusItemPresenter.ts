import { Status } from "tweeter-shared";
import type { AuthToken, User } from "tweeter-shared";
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

    public constructor(view: StatusItemView) {
        super(view);
        this._statusService = new StatusService();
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

    public get statusService(): StatusService {
        return this._statusService;
    }
    public set statusService(value: StatusService) {
        this._statusService = value;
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
