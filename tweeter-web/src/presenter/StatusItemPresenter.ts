import { Status } from "tweeter-shared";
import type { AuthToken, User } from "tweeter-shared";
import { UserService } from "../model/service/UserService";
import { View, Presenter } from "./Presenter";
import { StatusService } from "../model/service/StatusService";
import { PageView, PagePresenter } from "./PagePresenter";

const PAGE_SIZE = 10;

export interface StatusItemView extends PageView<Status> {}

export class StatusItemPresenter extends PagePresenter<Status, StatusService> {
    public constructor(view: StatusItemView) {
        super(view);
    }

    public reset() {
        this.lastItem = null;
        this.hasMoreItems = true;
    }

    // TODO - split this for feed/story?
    protected getMoreItems(
        authToken: AuthToken,
        userAlias: string,
        pageSize: number,
        lastItem: Status | null,
    ): Promise<[Status[], boolean]> {
        return this.itemService.loadMoreStatusItems(authToken, userAlias, pageSize, lastItem);
    }

    protected getItemDescription(): string {
        return "status";
    }
    protected serviceFactory(): StatusService {
        return new StatusService();
    }
}
