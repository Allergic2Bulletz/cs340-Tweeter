import { AuthToken, FakeData, Status, Type, User } from "tweeter-shared";
import { useNavigate } from "react-router-dom";
import { useUserInfoActions, useUserInfoContext } from "../userInfo/UserActionHooks";
import { useMessageActions } from "../toaster/MessageHooks";

// Rules of Hooks
// 1. Only call hooks at the top level of a function component or another hook.
// 2. Only call hooks from React function components or custom hooks.
export const useNavigateToUser = (featurePath: string) => {
    const navigate = useNavigate();
    const { displayErrorMessage } = useMessageActions();
    const { displayedUser, authToken } = useUserInfoContext();
    const { setDisplayedUser } = useUserInfoActions();

    const extractAlias = (value: string): string => {
        const index = value.indexOf("@");
        return value.substring(index);
    };

    const getUser = async (authToken: AuthToken, alias: string): Promise<User | null> => {
        // TODO: Replace with the result of calling server
        return FakeData.instance.findUserByAlias(alias);
    };

    const navigateToUser = async (event: React.MouseEvent) => {
        event.preventDefault();

        try {
            const alias = extractAlias(event.target.toString());

            const toUser = await getUser(authToken!, alias);

            if (toUser) {
                if (!toUser.equals(displayedUser!)) {
                    setDisplayedUser(toUser);
                    navigate(`${featurePath}/${toUser.alias}`);
                }
            }
        } catch (error) {
            displayErrorMessage(`Failed to get user because of exception: ${error}`);
        }
    };

    return { navigateToUser };
};
