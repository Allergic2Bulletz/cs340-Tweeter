import { MessageView, Presenter, View } from "./Presenter";
import { User, AuthToken, Status } from "tweeter-shared";
import { StatusService } from "../model/service/StatusService";

export const POST_MESSAGE_SUCCESS = "Status successfully posted!";

export interface PostStatusView extends MessageView {
    setIsLoading(isLoading: boolean): void;
    setPost(post: string): void;
}

export class PostStatusPresenter extends Presenter<PostStatusView> {
    private _statusService: StatusService;
    constructor(view: PostStatusView) {
        super(view);
        this._statusService = new StatusService();
    }

    public async submitPost(post: string, currentUser: User, authToken: AuthToken) {
        try {
            this.view.setIsLoading(true);
            this.view.displayInfoMessage("Posting status...", 0); // this never expires?

            const status = new Status(post, currentUser!, Date.now());

            await this.statusService.postStatus(authToken!, status);
            this.view.deleteLastMessage(); // clear the "Posting status..." message before showing "Status posted!"
            this.view.setPost("");
            this.view.displayInfoMessage(POST_MESSAGE_SUCCESS, 2000);
        } catch (error) {
            this.view.deleteLastMessage();
            this.view.displayErrorMessage(`Failed to post the status because of exception: ${error}`);
        } finally {
            this.view.setIsLoading(false);
        }
    }

    public checkButtonStatus(
        post: string,
        currentUser: User | null,
        authToken: AuthToken | null,
        isLoading: boolean,
    ): boolean {
        return !post.trim() || !authToken || !currentUser || isLoading;
    }

    private get statusService(): StatusService {
        return this._statusService;
    }
}
