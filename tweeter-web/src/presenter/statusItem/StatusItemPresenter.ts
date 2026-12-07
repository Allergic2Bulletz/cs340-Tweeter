import { Status } from "tweeter-shared";
import type { AuthToken } from "tweeter-shared";
import { StatusService } from "../../model/service/StatusService";
import { PageView, PagePresenter } from "../PagePresenter";

export interface StatusItemView extends PageView<Status> {}

export abstract class StatusItemPresenter extends PagePresenter<Status, StatusService> {
    public constructor(view: StatusItemView) {
        super(view);
    }

    public reset() {
        this.lastItem = null;
        this.hasMoreItems = true;
    }

    // TODO - split this for feed/story?
    protected abstract getMoreItems(
        authToken: AuthToken,
        userAlias: string,
        pageSize: number,
        lastItem: Status | null,
    ): Promise<[Status[], boolean]>;

    protected getItemDescription(): string {
        return "status";
    }
    protected serviceFactory(): StatusService {
        return new StatusService();
    }
}
