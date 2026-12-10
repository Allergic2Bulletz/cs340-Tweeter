// AI-assisted: see AI-ATTRIBUTION.md
import "isomorphic-fetch";
import { anything, instance, mock, verify } from "@typestrong/ts-mockito";
import { AuthToken, User } from "tweeter-shared";
import { PostStatusPresenter, PostStatusView } from "../../src/presenter/PostStatusPresenter";
import { StatusService } from "../../src/model/service/StatusService";
import { UserService } from "../../src/model/service/UserService";

// M4B integration test: posts a status through the real PostStatusPresenter
// and the deployed server, then reads it back from the user's story.
// Uses @posttester (password "password"), which tweeter-server's seed script
// creates (npm run seed). It follows no one and has no followers, so its test
// posts don't reach anyone's feed.
const ALIAS = "@posttester";
const PASSWORD = "password";

// Lambda cold starts can take a few seconds per call.
jest.setTimeout(30000);

describe("Posting a status (integration)", () => {
    const userService = new UserService();
    const statusService = new StatusService();
    let currentUser: User;
    let authToken: AuthToken;

    beforeAll(async () => {
        [currentUser, authToken] = await userService.login(ALIAS, PASSWORD);
    });

    afterAll(async () => {
        if (authToken) {
            await userService.logout(authToken);
        }
    });

    it("shows the success message and adds the status to the user's story", async () => {
        const mockView = mock<PostStatusView>();
        const presenter = new PostStatusPresenter(instance(mockView));
        const post = `Integration test post ${Date.now()}`;

        const before = Date.now();
        await presenter.submitPost(post, currentUser, authToken);
        const after = Date.now();

        verify(
            mockView.displayInfoMessage(
                PostStatusPresenter.POST_MESSAGE_SUCCESS,
                PostStatusPresenter.POST_SUCCESS_NOTIFICAITON_DURATION,
            ),
        ).once();
        verify(mockView.displayErrorMessage(anything())).never();

        const [story] = await statusService.loadMoreStoryItems(authToken, ALIAS, 10, null);
        const newest = story[0];
        expect(newest.post).toBe(post);
        expect(newest.user.alias).toBe(ALIAS);
        expect(newest.user.firstName).toBe(currentUser.firstName);
        expect(newest.user.lastName).toBe(currentUser.lastName);
        expect(newest.timestamp).toBeGreaterThanOrEqual(before);
        expect(newest.timestamp).toBeLessThanOrEqual(after);
    });
});
