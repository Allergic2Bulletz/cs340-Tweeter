import { useContext } from "react";
import { UserInfoContext, UserInfoActionsContext } from "../userInfo/UserInfoContexts";
import { useState, useEffect } from "react";
import { useMessageActions } from "../toaster/MessageHooks";
import InfiniteScroll from "react-infinite-scroll-component";
import { AuthToken, FakeData, User } from "tweeter-shared";
import { useParams } from "react-router-dom";
import UserItem from "../userItem/UserItem";

export const PAGE_SIZE = 10;

interface Props {
    kind: string; // either "Followees" or "Followers"
}

const ConnectionScroller = (props: Props) => {
    const { displayErrorMessage } = useMessageActions();
    const [items, setItems] = useState<User[]>([]);
    const [hasMoreItems, setHasMoreItems] = useState(true);
    const [lastItem, setLastItem] = useState<User | null>(null);

    const addItems = (newItems: User[]) => setItems((previousItems) => [...previousItems, ...newItems]);

    const { displayedUser, authToken } = useContext(UserInfoContext);
    const { setDisplayedUser } = useContext(UserInfoActionsContext);
    const { displayedUser: displayedUserAliasParam } = useParams();

    let featurePath: string;
    if (props.kind == "Followees") {
        featurePath = "/followees";
    } else {
        featurePath = "/followers";
    }

    // Update the displayed user context variable whenever the displayedUser url parameter changes. This allows browser forward and back buttons to work correctly.
    useEffect(() => {
        if (authToken && displayedUserAliasParam && displayedUserAliasParam != displayedUser!.alias) {
            getUser(authToken!, displayedUserAliasParam!).then((toUser) => {
                if (toUser) {
                    setDisplayedUser(toUser);
                }
            });
        }
    }, [displayedUserAliasParam]);

    // Initialize the component whenever the displayed user changes
    useEffect(() => {
        reset();
        loadMoreItems(null);
    }, [displayedUser]);

    const reset = async () => {
        setItems(() => []);
        setLastItem(() => null);
        setHasMoreItems(() => true);
    };

    const loadMoreItems = async (lastItem: User | null) => {
        try {
            const [newItems, hasMore] = await loadMoreConnections(
                authToken!,
                displayedUser!.alias,
                PAGE_SIZE,
                lastItem,
            );

            setHasMoreItems(() => hasMore);
            setLastItem(() => newItems[newItems.length - 1]);
            addItems(newItems);
        } catch (error) {
            displayErrorMessage(`Failed to load ${props.kind.toLowerCase()} because of exception: ${error}`);
        }
    };

    const loadMoreConnections = async (
        authToken: AuthToken,
        userAlias: string,
        pageSize: number,
        lastFollowee: User | null,
    ): Promise<[User[], boolean]> => {
        // TODO: Replace with the result of calling server
        return FakeData.instance.getPageOfUsers(lastFollowee, pageSize, userAlias);
    };

    const getUser = async (authToken: AuthToken, alias: string): Promise<User | null> => {
        // TODO: Replace with the result of calling server
        return FakeData.instance.findUserByAlias(alias);
    };

    return (
        <div className="container px-0 overflow-visible vh-100">
            <InfiniteScroll
                className="pr-0 mr-0"
                dataLength={items.length}
                next={() => loadMoreItems(lastItem)}
                hasMore={hasMoreItems}
                loader={<h4>Loading...</h4>}
            >
                {items.map((item, index) => (
                    <div key={index} className="row mb-3 mx-0 px-0 border rounded bg-white">
                        <UserItem user={item} featurePath={featurePath} />
                    </div>
                ))}
            </InfiniteScroll>
        </div>
    );
};

export default ConnectionScroller;
