import { AuthToken, FakeData, Status, Type, User } from "tweeter-shared";
import { useNavigate } from "react-router-dom";
import { useUserInfoActions, useUserInfoContext } from "../userInfo/UserActionHooks";
import { useMessageActions } from "../toaster/MessageHooks";

export const navigateToUser = async (event: React.MouseEvent, featurePath: string) => {
    event.preventDefault();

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
