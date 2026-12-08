import { mock, instance, verify, anything, spy, when, capture } from "@typestrong/ts-mockito"
import { AppNavbarPresenterView, AppNavbarPresenter } from "../../src/presenter/AppNavbarPresenter";
import { AuthToken } from "tweeter-shared";
import { UserService } from "../../src/model/service/UserService";

describe("AppNavbarPresenter", () => {
    let mockAppNavbarPresenterView: AppNavbarPresenterView;
    // when(mockAppNavbarPresenterView.displayInfoMessage(anything(), 0)).thenReturn("messageId123") // could use this to assert that a targeted deleteMessage will delete the correct toast
    let appNavbarPresenter: AppNavbarPresenter;
    let mockUserService: UserService

    const authToken = new AuthToken("test-token", Date.now());
    beforeEach(() => {
        mockAppNavbarPresenterView = mock<AppNavbarPresenterView>();
        mockUserService = mock<UserService>();
        const mockAppNavbarPresenterViewInstance = instance(mockAppNavbarPresenterView);

        const appNavbarPresenterSpy = spy(new AppNavbarPresenter(mockAppNavbarPresenterViewInstance));
        appNavbarPresenter = instance(appNavbarPresenterSpy);

        when(appNavbarPresenterSpy.userService).thenReturn(instance(mockUserService));
    });

    it("tells the view to display a logging out message", async () => {
        await appNavbarPresenter.logOut(authToken);
        verify(mockAppNavbarPresenterView.displayInfoMessage(AppNavbarPresenter.LOGGING_OUT_MESSAGE, 0)).once();
    });

    it("calls logout on the user service with the correct auth token", async () => {
        await appNavbarPresenter.logOut(authToken);
        verify(mockUserService.logout(authToken)).once()
        // These do the same thing - verifying the logout call and capturing the argument to check it
        let [capturedAuthToken] = capture(mockUserService.logout).last();
        expect(capturedAuthToken).toBe(authToken);
    });

    it("tells the view to clear the info message that was displayed previously, clear the user info, and navigate to the login page when logout is successful", async () => {
        await appNavbarPresenter.logOut(authToken);
        verify(mockAppNavbarPresenterView.clearLastInfoMessage()).once();
        verify(mockAppNavbarPresenterView.clearUserInfo()).once();
        verify(mockAppNavbarPresenterView.navigate(AppNavbarPresenter.LOGIN_PATH)).once();
        verify(mockAppNavbarPresenterView.displayErrorMessage(anything())).never();
    });

    it("tells the view to display an error message and does not tell it to clear the info message, clear the user info or navigate to the login page when logout fails", async () => {
        const errorMessage = "An error occurred";
        const description = AppNavbarPresenter.LOG_OUT_DESCRIPTION;
        when(mockUserService.logout(anything())).thenReject(new Error(errorMessage)); // thenReject is async thenThrow

        await appNavbarPresenter.logOut(authToken);
        let [errorString] = capture(mockAppNavbarPresenterView.displayErrorMessage).last();
        console.log(errorString);
        verify(mockAppNavbarPresenterView.displayErrorMessage(`Failed to ${description} because of exception: Error: ${errorMessage}`)).once();
        verify(mockAppNavbarPresenterView.clearLastInfoMessage()).never();
        verify(mockAppNavbarPresenterView.clearUserInfo()).never();
        verify(mockAppNavbarPresenterView.navigate(AppNavbarPresenter.LOGIN_PATH)).never();
    })
});

