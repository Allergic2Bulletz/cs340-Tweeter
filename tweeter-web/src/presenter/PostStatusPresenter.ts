import { MessageView, Presenter, View } from "./Presenter";
import { User, AuthToken, Status } from "tweeter-shared";
import { StatusService } from "../model/service/StatusService";

export const POST_MESSAGE_SUCCESS = "Successfully posted!";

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
        await this.doFailureReportingOperation(async () => {
            this.view.setIsLoading(true);
            this.view.displayInfoMessage("Posting status...", 0);

            const status = new Status(post, currentUser!, Date.now());
<<<<<<< HEAD
=======
            // If this fails, then we will show an error message but not automatically clear the "Posting status" toast
>>>>>>> 7c2c503204cfd0cf0a549627de4d17f6ae889a23
            try {
                await this.statusService.postStatus(authToken!, status);
            } finally {
                this.view.deleteLastMessage(); // This is a NESTED finally, so it executes after try and the catch, but before the outer finally
            }
            this.view.setPost("");
            this.view.displayInfoMessage(POST_MESSAGE_SUCCESS, 2000);
        },
        "post the status",
        () => {
            this.view.setIsLoading(false);
        }
        )
    }

    public checkButtonStatus(
        post: string,
        currentUser: User | null,
        authToken: AuthToken | null,
        isLoading: boolean,
    ): boolean {
        return !post.trim() || !authToken || !currentUser || isLoading;
    }

    protected get statusService(): StatusService {
        return this._statusService;
    }
}
