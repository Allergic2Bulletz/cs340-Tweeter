import "./Login.css";
import "bootstrap/dist/css/bootstrap.css";
import { useMessageActions } from "../../toaster/MessageHooks";
import { useUserInfoActions } from "../../userInfo/UserInfoHooks";
import { useState, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { LoginPresenter } from "../../../presenter/authentication/LoginPresenter";
import { AuthView } from "../../../presenter/authentication/AuthPresenter";
import AuthenticationFormLayout from "../AuthenticationFormLayout";
import AuthFields from "../AuthenticationFields";

interface Props {
    originalUrl?: string;
    presenter?: LoginPresenter;
}

const Login = (props: Props) => {
    const [alias, setAlias] = useState("");
    const [password, setPassword] = useState("");
    const [rememberMe, setRememberMe] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const navigate = useNavigate();
    const { updateUserInfo } = useUserInfoActions();
    const { displayErrorMessage } = useMessageActions();

    const checkSubmitButtonStatus = (): boolean => {
        return presenterRef.current!.checkSubmitButtonStatus(alias, password);
    };

    const observer: AuthView = {
        setIsLoading(isLoading: boolean): void {
            setIsLoading(isLoading);
        },
        navigate(url: string): void {
            navigate(url);
        },
        updateUserInfo(user: any, authUser: any, authToken: any, rememberMe: boolean): void {
            updateUserInfo(user, authUser, authToken, rememberMe);
        },
        displayErrorMessage(message: string): void {
            displayErrorMessage(message);
        },
    };

    const presenterRef = useRef<LoginPresenter | null>(null);
    if (!presenterRef.current && !props.presenter) {
        presenterRef.current = new LoginPresenter(observer);
    } else if (props.presenter) {
        presenterRef.current = props.presenter;
    }

    const loginOnEnter = (event: React.KeyboardEvent<HTMLElement>) => {
        if (event.key == "Enter" && !checkSubmitButtonStatus()) {
            doLogin();
        }
    };

    const doLogin = async () => {
        await presenterRef.current!.logIn(alias, password, rememberMe, props.originalUrl);
    };

    const switchAuthenticationMethodFactory = () => {
        return (
            <div className="mb-3">
                Not registered? <Link to="/register">Register</Link>
            </div>
        );
    };

    return (
        <AuthenticationFormLayout
            headingText="Please Sign In"
            submitButtonLabel="Sign in"
            oAuthHeading="Sign in with:"
            inputFieldFactory={() => (
                <>
                    <AuthFields setAlias={setAlias} setPassword={setPassword} onEnterCallback={loginOnEnter} />
                </>
            )}
            switchAuthenticationMethodFactory={switchAuthenticationMethodFactory}
            setRememberMe={setRememberMe}
            submitButtonDisabled={checkSubmitButtonStatus}
            isLoading={isLoading}
            submit={doLogin}
        />
    );
};

export default Login;
