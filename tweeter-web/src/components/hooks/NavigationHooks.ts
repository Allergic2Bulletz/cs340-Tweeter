import { User } from "tweeter-shared";
import { useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useUserInfoActions, useUserInfo } from "../userInfo/UserInfoHooks";
import { useMessageActions } from "../toaster/MessageHooks";
import { UserNavigationPresenter, UserNavigationView } from "../../presenter/NavigationHookPresenter";

// Rules of Hooks
// 1. Only call hooks at the top level of a function component or another hook.
// 2. Only call hooks from React function components or custom hooks.
export const useNavigateToUser = (featurePath: string) => {
    const navigate = useNavigate();
    const { displayErrorMessage } = useMessageActions();
    const { displayedUser, authToken } = useUserInfo();
    const { setDisplayedUser } = useUserInfoActions();

    const observer: UserNavigationView = {
        navigate: (path: string) => navigate(path),
        setDisplayedUser: (user: User) => setDisplayedUser(user),
        displayErrorMessage: (message: string) => displayErrorMessage(message),
    };
    const presenterRef = useRef<UserNavigationPresenter | null>(null);
    if (!presenterRef.current) {
        presenterRef.current = new UserNavigationPresenter(observer);
    }

    const navigateToUser = async (event: React.MouseEvent) => {
        event.preventDefault();
        await presenterRef.current?.navigateToUser(
            event.currentTarget.toString(),
            authToken!,
            displayedUser!,
            featurePath,
        );
    };

    return { navigateToUser };
};
