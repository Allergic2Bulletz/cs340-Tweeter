import AuthenticationFormLayout from "./AuthenticationFormLayout";
import React from "react";
import { Link } from "react-router-dom";


interface Props {
    authKind: "login" | "register";
    inputFieldFactory: () => JSX.Element;
    setRememberMe: (value: boolean) => void;
    submitButtonDisabled: () => boolean;
    isLoading: boolean;
    onSubmit: () => void;
}

// There's a bunch of shared logic between login and register forms; this sits between them and the AuthenticationFormLayout component to reduce code duplication
// Data goes into the AuthFormLayout component, shared logic is in Wrapper, unique logic is handled in the respective login or register components
const AuthFormWrapper = (props: Props) => {

    // Check that all the required fields are filled before enabling the submit button
    // Actually not going to do this because there's a possibility we put more checks on specific fields in either login or register forms later
    // const checkSubmitButtonStatus = () => {
    //     return !props.requiredFieldsBeforeSubmit;
    // };

    const switchAuthenticationMethodFactory = () => {
        if (props.authKind === "login") {
            return (
                <div className="mb-3">
                    Not registered? <Link to="/register">Register</Link>
                </div>
            );
        } else {
            return (
                <div className="mb-3">
                    Already registered? <Link to="/login">Sign in</Link>
                </div>
            );
        }
    };

    return (
        <AuthenticationFormLayout
        headingText={props.authKind === "login" ? "Please Login" : "Please Register"}
        submitButtonLabel={props.authKind === "login" ? "Login" : "Register"}
        oAuthHeading={props.authKind === "login" ? "Login with:" : "Register with:"}
        inputFieldFactory={props.inputFieldFactory}
        switchAuthenticationMethodFactory={switchAuthenticationMethodFactory}
        setRememberMe={props.setRememberMe}
        submitButtonDisabled={props.submitButtonDisabled}
        isLoading={props.isLoading}
        submit={props.onSubmit}
        />
    );
};

export default AuthFormWrapper;