import { Status } from "tweeter-shared";
import type { AuthToken } from "tweeter-shared";
import { StatusItemPresenter, StatusItemView } from "./StatusItemPresenter";

class StoryItemPresenter extends StatusItemPresenter {
    public constructor(view: StatusItemView) {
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
export default StoryItemPresenter;
