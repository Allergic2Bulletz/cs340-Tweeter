import { User, AuthToken } from "tweeter-shared";
import { useContext } from "react";
import { UserInfoContext, UserInfoActionsContext } from "./UserInfoContexts";

// Userinfo + actions are sort of like substitutes for auth cookies / session management
// We basically just want to reduce the reliance on context, so package it into a hook
interface UserInfoActions {
    updateUserInfo: (currentUser: User, displayedUser: User | null, authToken: AuthToken, remember: boolean) => void;
    clearUserInfo: () => void;
    setDisplayedUser: (user: User) => void;
}

// Ok but really what is the point of this one?
export const useUserInfoActions = (): UserInfoActions => {
    const { updateUserInfo, clearUserInfo, setDisplayedUser } = useContext(UserInfoActionsContext);
    // Define your user info actions here
    return {
        updateUserInfo: (currentUser: User, displayedUser: User | null, authToken: AuthToken, remember: boolean) => {
            updateUserInfo(currentUser, displayedUser, authToken, remember);
        },
        clearUserInfo: () => {
            clearUserInfo();
        },
        setDisplayedUser: (user: User) => {
            setDisplayedUser(user);
        },
    };
};

export const useUserInfoContext = () => {
    return useContext(UserInfoContext);
};
