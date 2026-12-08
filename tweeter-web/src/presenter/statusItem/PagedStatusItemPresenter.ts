import { Status } from "tweeter-shared";
import type { AuthToken } from "tweeter-shared";
import { StatusService } from "../../model/service/StatusService";
import { PagedPresenterView, PagedPresenter } from "../PagedPresenter";

export interface PagedStatusItemPresenterView extends PagedPresenterView<Status> {}

export abstract class PagedStatusItemPresenter extends PagedPresenter<Status, StatusService> {
    public constructor(view: PagedStatusItemPresenterView) {
        super(view);
    }

    protected getItemDescription(): string {
        return "status";
    }
    protected serviceFactory(): StatusService {
        return new StatusService();
    }
}
