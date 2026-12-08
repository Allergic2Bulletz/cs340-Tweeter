import { Status } from "tweeter-shared";
import type { AuthToken } from "tweeter-shared";
import { PagedStatusItemPresenter } from "./PagedStatusItemPresenter";
import { PagedPresenterView } from "../PagedPresenter";

class StoryPresenter extends PagedStatusItemPresenter {
    public constructor(view: PagedPresenterView<Status>) {
        super(view);
    }

    protected getMoreItems(
        authToken: AuthToken,
        userAlias: string,
        pageSize: number,
        lastItem: Status | null,
    ): Promise<[Status[], boolean]> {
        return this.itemService.loadMoreStoryItems(authToken, userAlias, pageSize, lastItem);
    }
}
export default StoryPresenter;
