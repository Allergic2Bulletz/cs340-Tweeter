import { Status } from "tweeter-shared";
import type { AuthToken } from "tweeter-shared";
import { StatusService } from "../../model/service/StatusService";
import { PageView, PagedPresenter } from "../PagedPresenter";

export interface StatusItemView extends PageView<Status> {}

export abstract class PagedStatusItemPresenter extends PagedPresenter<Status, StatusService> {
    public constructor(view: StatusItemView) {
        super(view);
    }

    protected getItemDescription(): string {
        return "status";
    }
    protected serviceFactory(): StatusService {
        return new StatusService();
    }
}
