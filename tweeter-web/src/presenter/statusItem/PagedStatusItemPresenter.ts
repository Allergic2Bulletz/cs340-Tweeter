import { Status } from "tweeter-shared";
import type { AuthToken } from "tweeter-shared";
import { StatusService } from "../../model/service/StatusService";
import { PagedPresenterView, PagedPresenter } from "../PagedPresenter";

export abstract class PagedStatusItemPresenter extends PagedPresenter<Status, StatusService> {
    public constructor(view: PagedPresenterView<Status>) {
        super(view);
    }

    protected getItemDescription(): string {
        return "status";
    }
    protected serviceFactory(): StatusService {
        return new StatusService();
    }
}
