import type { PagedPresenterView, PagedPresenter } from "../../presenter/PagedPresenter";
import { useState, useEffect } from "react";
import { usePresenter } from "../hooks/PresenterHooks";
import { useMessageActions } from "../toaster/MessageHooks";
import InfiniteScroll from "react-infinite-scroll-component";
import { useParams } from "react-router";
import { useUserInfo, useUserInfoActions } from "../userInfo/UserInfoHooks";

interface Props<ItemType, ServiceType> {
    presenterGenerator: (observer: PagedPresenterView<ItemType>) => PagedPresenter<ItemType, ServiceType>;
    itemComponentGenerator: (item: ItemType) => JSX.Element; //
}

const ItemScroller = <ItemType, ServiceType>(props: Props<ItemType, ServiceType>) => {
    const { displayErrorMessage } = useMessageActions();
    const [items, setItems] = useState<ItemType[]>([]);

    const { displayedUser, authToken } = useUserInfo();
    const { setDisplayedUser } = useUserInfoActions();
    const { displayedUser: displayedUserAliasParam } = useParams();

    const observer: PagedPresenterView<ItemType> = {
        addItems: (newItems: ItemType[]) => setItems((previousItems) => [...previousItems, ...newItems]),
        displayErrorMessage: displayErrorMessage,
        setDisplayedUser: setDisplayedUser,
    };

    const presenter = usePresenter(() => props.presenterGenerator(observer));

    // Update the displayed user context variable whenever the displayedUser url parameter changes. This allows browser forward and back buttons to work correctly.
    useEffect(() => {
        // Only rendered under AuthenticatedRoutes so we should have an authToken + displayedUser
        if (authToken && displayedUserAliasParam && displayedUserAliasParam != displayedUser!.alias) {
            presenter.updateDisplayedUser(authToken, displayedUserAliasParam);
        }

    }, [displayedUserAliasParam]);

    // Initialize the component whenever the displayed user changes
    useEffect(() => {
        reset();
        loadMoreItems();
    }, [displayedUser]);

    const reset = async () => {
        setItems(() => []);
        presenter.reset();
    };

    const loadMoreItems = async () => {
        presenter.loadMoreItems(authToken!, displayedUser!.alias);
    };

    return (
        <div className="container px-0 overflow-visible vh-100">
            <InfiniteScroll
                className="pr-0 mr-0"
                dataLength={items.length}
                next={() => loadMoreItems()}
                hasMore={presenter.hasMoreItems}
                loader={<h4>Loading...</h4>}
            >
                {items.map((item, index) => (
                    <div key={index} className="row mb-3 mx-0 px-0 border rounded bg-white">
                        {props.itemComponentGenerator(item)}
                    </div>
                ))}
            </InfiniteScroll>
        </div>
    );
};

export default ItemScroller;
