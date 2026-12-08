import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom";
import { anything, instance, mock, spy, verify, when } from "@typestrong/ts-mockito";
import { AuthToken, User } from "tweeter-shared";

import PostStatus from "../../src/components/postStatus/PostStatus";
import { PostStatusPresenter, PostStatusView } from "../../src/presenter/PostStatusPresenter";
import { useUserInfo } from "../../src/components/userInfo/UserInfoHooks";

// mock the useUserInfo hook to get a user and auth token
jest.mock("../../src/components/userInfo/UserInfoHooks", () => ({
    ...jest.requireActual("../../src/components/userInfo/UserInfoHooks"),
    __esModule: true,
    useUserInfo: jest.fn(),
}));

describe("PostStatus Component", () => {
    const mockUserInstance = instance(mock<User>());
    const mockAuthTokenInstance = instance(mock<AuthToken>());

    beforeAll(() => {
        (useUserInfo as jest.Mock).mockReturnValue({
            currentUser: mockUserInstance,
            authToken: mockAuthTokenInstance,
        });
    });

    it("starts with the Post Status and Clear buttons disabled", () => {
        const { postStatusButton, clearButton } = renderPostStatusAndGetElements();
        expect(postStatusButton).toBeDisabled();
        expect(clearButton).toBeDisabled();
    });

    it("enables both buttons when the text field has text", async () => {
        const { user, postStatusButton, clearButton, postField } = renderPostStatusAndGetElements();
        await user.type(postField, "Hello World");
        expect(postStatusButton).toBeEnabled();
        expect(clearButton).toBeEnabled();
    });

    it("disables both buttons when the text field is cleared", async () => {
        const { user, postStatusButton, clearButton, postField } = renderPostStatusAndGetElements();
        await user.type(postField, "Hello World");
        expect(postStatusButton).toBeEnabled();
        expect(clearButton).toBeEnabled();

        await user.clear(postField);
        expect(postStatusButton).toBeDisabled();
        expect(clearButton).toBeDisabled();
    });

    it("calls the presenter's submitPost method with correct parameters when the Post Status button is pressed", async () => {
        const mockView = mock<PostStatusView>();
        
        const presenterSpy = spy(new PostStatusPresenter(instance(mockView)));
        when(presenterSpy.submitPost(anything(), anything(), anything())).thenResolve(); // Voids the actual call
        const mockPresenterSpyInstance = instance(presenterSpy);

        const { user, postStatusButton, postField } = renderPostStatusAndGetElements(mockPresenterSpyInstance);
        await user.type(postField, "Hello World");
        await user.click(postStatusButton);

        verify(presenterSpy.submitPost("Hello World", mockUserInstance, mockAuthTokenInstance)).once();
    });
});

function renderPostStatus(presenter?: PostStatusPresenter) {
    return render(<PostStatus presenter={presenter} />);
}

function renderPostStatusAndGetElements(presenter?: PostStatusPresenter) {
    const user = userEvent.setup();

    renderPostStatus(presenter);

    const postStatusButton = screen.getByRole("button", { name: /Post Status/i });
    const clearButton = screen.getByRole("button", { name: /Clear/i });
    const postField = screen.getByPlaceholderText(/What's on your mind/i);

    return { user, postStatusButton, clearButton, postField };
}
