import { mock, instance, verify, anything, spy, when, capture } from "@typestrong/ts-mockito"
import { PostStatusView, PostStatusPresenter } from "../../src/presenter/PostStatusPresenter";
import { AuthToken, User } from "tweeter-shared";
import { StatusService } from "../../src/model/service/StatusService";

describe("PostStatusPresenter", () => {
    let mockPostStatusView: PostStatusView;
    let postStatusPresenter: PostStatusPresenter;
    let mockStatusService: StatusService;

    const authToken = new AuthToken("test-token", Date.now());
    const currentUser = new User("Test", "User", "@testuser", "https://example.com/image.png");
    const post = "Hello, Tweeter!";

    beforeEach(() => {
        mockPostStatusView = mock<PostStatusView>();
        mockStatusService = mock<StatusService>();
        const mockPostStatusViewInstance = instance(mockPostStatusView);

        const postStatusPresenterSpy = spy(new PostStatusPresenter(mockPostStatusViewInstance));
        postStatusPresenter = instance(postStatusPresenterSpy);

        when(postStatusPresenterSpy.statusService).thenReturn(instance(mockStatusService));
    });

    it("tells the view to display a posting status message", async () => {
        await postStatusPresenter.submitPost(post, currentUser, authToken);
        verify(mockPostStatusView.displayInfoMessage(PostStatusPresenter.POST_MESSAGE_WORKING, 0)).once();

        verify(mockPostStatusView.displayErrorMessage(anything())).never();
    });

    it("calls postStatus on the status service with the correct status string and auth token", async () => {
        await postStatusPresenter.submitPost(post, currentUser, authToken);
        // verify(mockStatusService.postStatus(authToken, anything())).once();
        let [capturedAuthToken, capturedStatus] = capture(mockStatusService.postStatus).last();
        expect(capturedAuthToken).toBe(authToken);
        expect(capturedStatus.post).toBe(post);

        verify(mockPostStatusView.displayErrorMessage(anything())).never();
    });

    it("tells the view to clear the info message, clear the post, and display a status posted message when posting is successful", async () => {
        await postStatusPresenter.submitPost(post, currentUser, authToken);
        verify(mockPostStatusView.clearLastInfoMessage()).once();
        verify(mockPostStatusView.setPost("")).once();
        verify(mockPostStatusView.displayInfoMessage(PostStatusPresenter.POST_MESSAGE_SUCCESS, PostStatusPresenter.POST_SUCCESS_NOTIFICAITON_DURATION)).once();

        verify(mockPostStatusView.displayErrorMessage(anything())).never();
    });

    it("tells the view to clear the info message and display an error message, but does not clear the post or display a status posted message when posting fails", async () => {
        const errorMessage = "An error occurred";
        when(mockStatusService.postStatus(anything(), anything())).thenReject(new Error(errorMessage));

        await postStatusPresenter.submitPost(post, currentUser, authToken);

        verify(mockPostStatusView.displayErrorMessage(anything())).once();
        verify(mockPostStatusView.clearLastInfoMessage()).once(); // should run once to clear the "Posting status..." message
        verify(mockPostStatusView.setPost("")).never();
        verify(mockPostStatusView.displayInfoMessage(PostStatusPresenter.POST_MESSAGE_SUCCESS, PostStatusPresenter.POST_SUCCESS_NOTIFICAITON_DURATION)).never();
    });
});
