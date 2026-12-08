import { MemoryRouter } from "react-router-dom";
import Login from "../../../../src/components/authentication/login/Login";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { library } from "@fortawesome/fontawesome-svg-core";
import { fab } from "@fortawesome/free-brands-svg-icons";
import "@testing-library/jest-dom";
import { LoginPresenter } from "../../../../src/presenter/authentication/LoginPresenter";
import { anything, instance, mock, verify, when } from "@typestrong/ts-mockito";

library.add(fab);

describe("Login Component", () => {
    it("starts with the sign in button disabled", () => {
        const { signInButton } = renderLoginAndGetElement("/");
        expect(signInButton).toBeDisabled();
    })

    it("enables the sign in button when alias and password have text", async () => {
        const { user, signInButton, aliasField, passwordField } = renderLoginAndGetElement("/");
        await user.type(aliasField, "foo");
        await user.type(passwordField, "bar");
        expect(signInButton).toBeEnabled();
    });

    it("disables the sign in button when either alias or password are empty", async () => {
        const { user, signInButton, aliasField, passwordField } = renderLoginAndGetElement("/");
        await user.type(aliasField, "foo");
        await user.type(passwordField, "bar");
        expect(signInButton).toBeEnabled();
        
        await user.clear(aliasField);
        expect(signInButton).toBeDisabled();
        
        await user.type(aliasField, "foo");
        await user.clear(passwordField);
        expect(signInButton).toBeDisabled();
    });

    it("calls the presenter's login method with correct parameters when the sign-in button is pressed", async () => {
        const mockPresenter = mock<LoginPresenter>();
        const mockPresenterInstance = instance(mockPresenter);
        
        
        const { user, signInButton, aliasField, passwordField, rememberMeCheckbox } = renderLoginAndGetElement("/", mockPresenterInstance);
        await user.type(aliasField, "foo");
        await user.type(passwordField, "bar");
        await user.click(rememberMeCheckbox);
        await user.click(signInButton);


        verify(mockPresenter.logIn("foo", "bar", true, "/")).once();

        // This will force disable the signInButton
        // when(mockPresenter.checkSubmitButtonStatus(anything(), anything())).thenReturn(true);
    });
})

function renderLogin(originalUrl: string, presenter?: LoginPresenter) {
    return render(
        <MemoryRouter>
            {!!presenter ? <Login originalUrl={originalUrl} presenter={presenter} /> : <Login originalUrl={originalUrl} />}
        </MemoryRouter>
    )
}

function renderLoginAndGetElement(originalUrl: string, presenter?: LoginPresenter) {
    const user = userEvent.setup();

    renderLogin(originalUrl, presenter);

    const signInButton = screen.getByRole("button", { name: /Login/i });
    const aliasField = screen.getByLabelText(/alias/i);
    const passwordField = screen.getByLabelText(/password/i);
    const rememberMeCheckbox = screen.getByLabelText(/remember me/i);

    return { user, signInButton, aliasField, passwordField, rememberMeCheckbox };
}