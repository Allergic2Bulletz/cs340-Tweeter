import "./App.css";
import { useUserInfo } from "./components/userInfo/UserInfoHooks";
import PageScroller from "./components/mainLayout/PageScroller";
import Login from "./components/authentication/login/Login";
import Register from "./components/authentication/register/Register";
import MainLayout from "./components/mainLayout/MainLayout";
import Toaster from "./components/toaster/Toaster";
import { FolloweePresenter } from "./presenter/userItem/FolloweePresenter";
import { FollowerPresenter } from "./presenter/userItem/FollowerPresenter";
import StatusItem from "./components/statusItem/StatusItem";
import { Status, User } from "tweeter-shared";
import { StatusService } from "./model/service/StatusService";
import { FollowService } from "./model/service/FollowService";
import UserItem from "./components/userItem/UserItem";
import StoryItemPresenter from "./presenter/statusItem/StoryItemPresenter";
import FeedItemPresenter from "./presenter/statusItem/FeedItemPresenter";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";

const App = () => {
    const { currentUser, authToken } = useUserInfo();

    const isAuthenticated = (): boolean => {
        return !!currentUser && !!authToken;
    };

    return (
        <div>
            <Toaster position="top-right" />
            <BrowserRouter>{isAuthenticated() ? <AuthenticatedRoutes /> : <UnauthenticatedRoutes />}</BrowserRouter>
        </div>
    );
};

const buildStatusItem = (item: Status, featurePath: string) => (
    <StatusItem user={item.user} featurePath={featurePath} formattedDate={item.formattedDate} status={item} />
);
const buildUserItem = (item: User, featurePath: string) => <UserItem user={item} featurePath={featurePath} />;

const AuthenticatedRoutes = () => {
    const { displayedUser } = useUserInfo();

    return (
        <Routes>
            <Route element={<MainLayout />}>
                <Route index element={<Navigate to={`/feed/${displayedUser!.alias}`} />} />
                <Route
                    path="feed/:displayedUser"
                    element={
                        <PageScroller<Status, StatusService>
                            key={`Feed-${displayedUser!.alias}`}
                            featurePath="/feed"
                            presenterFactory={(observer) => new FeedItemPresenter(observer)}
                            contentFactory={(item) => buildStatusItem(item, "/feed")}
                        />
                    }
                />
                <Route
                    path="story/:displayedUser"
                    element={
                        <PageScroller<Status, StatusService>
                            key={`Story-${displayedUser!.alias}`}
                            featurePath="/story"
                            presenterFactory={(observer) => new StoryItemPresenter(observer)}
                            contentFactory={(item) => buildStatusItem(item, "/story")}
                        />
                    }
                />
                <Route
                    path="followees/:displayedUser"
                    element={
                        <PageScroller<User, FollowService>
                            key={`Followees-${displayedUser!.alias}`}
                            featurePath="/followees"
                            presenterFactory={(observer) => new FolloweePresenter(observer)}
                            contentFactory={(item) => buildUserItem(item, "/followees")}
                        />
                    }
                />
                <Route
                    path="followers/:displayedUser"
                    element={
                        <PageScroller<User, FollowService>
                            key={`Followers-${displayedUser!.alias}`}
                            featurePath="/followers"
                            presenterFactory={(observer) => new FollowerPresenter(observer)}
                            contentFactory={(item) => buildUserItem(item, "/followers")}
                        />
                    }
                />
                <Route path="logout" element={<Navigate to="/login" />} />
                <Route path="*" element={<Navigate to={`/feed/${displayedUser!.alias}`} />} />
            </Route>
        </Routes>
    );
};

const UnauthenticatedRoutes = () => {
    const location = useLocation();

    return (
        <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="*" element={<Login originalUrl={location.pathname} />} />
        </Routes>
    );
};

export default App;
