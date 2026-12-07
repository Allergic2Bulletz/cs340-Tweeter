import { Status } from "tweeter-shared";
import type { AuthToken } from "tweeter-shared";
import { StatusService } from "../../model/service/StatusService";
import { PageView, PagePresenter } from "../PagePresenter";

export interface StatusItemView extends PageView<Status> {}

export abstract class StatusItemPresenter extends PagePresenter<Status, StatusService> {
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
