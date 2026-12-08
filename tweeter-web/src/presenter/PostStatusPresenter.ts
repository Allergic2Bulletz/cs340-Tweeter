import { MessageView, Presenter, View } from "./Presenter";
import { User, AuthToken, Status } from "tweeter-shared";
import { StatusService } from "../model/service/StatusService";

export interface PostStatusView extends MessageView {
    setIsLoading(isLoading: boolean): void;
    setPost(post: string): void;
}

export class PostStatusPresenter extends Presenter<PostStatusView> {
    public static readonly POST_MESSAGE_SUCCESS = "Successfully posted!";
    public static readonly POST_MESSAGE_WORKING = "Posting status...";
    public static readonly POST_ERROR_DESCRIPTION = "post the status";
    public static readonly POST_SUCCESS_NOTIFICAITON_DURATION = 2000;
    
    private _statusService: StatusService;
    constructor(view: PostStatusView) {
        super(view);
        this._statusService = new StatusService();
    }

    public async submitPost(post: string, currentUser: User, authToken: AuthToken) {
        await this.doFailureReportingOperation(async () => {
            this.view.setIsLoading(true);
            this.view.displayInfoMessage(PostStatusPresenter.POST_MESSAGE_WORKING, 0);

            const status = new Status(post, currentUser!, Date.now());
            try {
                await this.statusService.postStatus(authToken!, status);
            } finally {
                this.view.clearLastInfoMessage(); // This is a NESTED finally, so it executes after try and the catch, but before the outer finally
            }
            this.view.setPost("");
            this.view.displayInfoMessage(PostStatusPresenter.POST_MESSAGE_SUCCESS, PostStatusPresenter.POST_SUCCESS_NOTIFICAITON_DURATION);
        },
        PostStatusPresenter.POST_ERROR_DESCRIPTION,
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

    public get statusService(): StatusService {
        return this._statusService;
    }
}
