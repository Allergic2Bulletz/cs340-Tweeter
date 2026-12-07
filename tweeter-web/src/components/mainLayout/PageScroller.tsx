import type { Status, User } from "tweeter-shared";
import type { PageView, PagePresenter } from "../../presenter/PagePresenter";
import { FollowService } from "../../model/service/FollowService";
import { StatusService } from "../../model/service/StatusService";
import { useRef, useState, useEffect } from "react";
import { useMessageActions } from "../toaster/MessageHooks";
import InfiniteScroll from "react-infinite-scroll-component";
import { useParams } from "react-router/dist/lib/hooks";
import { useUserInfo, useUserInfoActions } from "../userInfo/UserInfoHooks";

interface Props<ItemType = User | Status, ServiceType = StatusService | FollowService> {
    featurePath: string;
    view: PageView<ItemType>;
    presenterFactory: (observer: PageView<ItemType>) => PagePresenter<ItemType, ServiceType>;
    contentFactory: (item: ItemType) => JSX.Element; //
}

const PageScroller = <ItemType = User | Status, ServiceType = StatusService | FollowService>(
    props: Props<ItemType, ServiceType>,
) => {
    const { displayErrorMessage } = useMessageActions();
    const [items, setItems] = useState<ItemType[]>([]);

    const { displayedUser, authToken } = useUserInfo();
    const { setDisplayedUser } = useUserInfoActions();
    const { displayedUser: displayedUserAliasParam } = useParams();

    const observer: PageView<ItemType> = {
        addItems: (newItems: ItemType[]) => setItems((previousItems) => [...previousItems, ...newItems]),
        displayErrorMessage: displayErrorMessage,
    };

    const presenterRef = useRef<PagePresenter<ItemType, ServiceType> | null>(null);
    if (!presenterRef.current) {
        presenterRef.current = props.presenterFactory(observer);
    }

    // Update the displayed user context variable whenever the displayedUser url parameter changes. This allows browser forward and back buttons to work correctly.
    useEffect(() => {
        if (authToken && displayedUserAliasParam && displayedUserAliasParam != displayedUser!.alias) {
            presenterRef.current!.getUser(authToken!, displayedUserAliasParam!).then((toUser) => {
                if (toUser) {
                    setDisplayedUser(toUser);
                }
            });
        }
    }, [displayedUserAliasParam]);

    // Initialize the component whenever the displayed user changes
    useEffect(() => {
        reset();
        loadMoreItems();
    }, [displayedUser]);

    const reset = async () => {
        setItems(() => []);
        presenterRef.current!.reset();
    };

    const loadMoreItems = async () => {
        presenterRef.current!.loadMoreItems(authToken!, displayedUser!.alias);
    };

    return (
        <div className="container px-0 overflow-visible vh-100">
            <InfiniteScroll
                className="pr-0 mr-0"
                dataLength={items.length}
                next={() => loadMoreItems()}
                hasMore={presenterRef.current!.hasMoreItems}
                loader={<h4>Loading...</h4>}
            >
                {items.map((item, index) => (
                    <div key={index} className="row mb-3 mx-0 px-0 border rounded bg-white">
                        {props.contentFactory(item)}
                    </div>
                ))}
            </InfiniteScroll>
        </div>
    );
};
