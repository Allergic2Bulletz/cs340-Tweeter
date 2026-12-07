import "./App.css";
import { useUserInfo } from "./components/userInfo/UserInfoHooks";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import PageScroller from "./components/mainLayout/PageScroller";
import Login from "./components/authentication/login/Login";
import Register from "./components/authentication/register/Register";
import MainLayout from "./components/mainLayout/MainLayout";
import Toaster from "./components/toaster/Toaster";
import UserItemScroller from "./components/mainLayout/UserScroller";
import StatusScroller from "./components/mainLayout/StatusScroller";

import { FolloweePresenter } from "./presenter/FolloweePresenter";
import { FollowerPresenter } from "./presenter/FollowerPresenter";
import { StatusItemPresenter } from "./presenter/StatusItemPresenter";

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

const AuthenticatedRoutes = () => {
    const { displayedUser } = useUserInfo();

    return (
        <Routes>
            <Route element={<MainLayout />}>
                <Route index element={<Navigate to={`/feed/${displayedUser!.alias}`} />} />
                <Route
                    path="feed/:displayedUser"
                    element={
                        <PageScroller
                            key={`Feed-${displayedUser!.alias}`}
                            featurePath="/feed"
                            presenterFactory={(observer) => new StatusItemPresenter(observer)}
                            contentFactory={(item) => (
                                <StatusItem
                                    user={item.user}
                                    featurePath={props.featurePath}
                                    formattedDate={item.formattedDate}
                                    status={item}
                                />
                            )}
                        />
                    }
                />
                <Route
                    path="story/:displayedUser"
                    element={
                        <StatusScroller
                            key={`Story-${displayedUser!.alias}`}
                            featurePath="/story"
                            presenterFactory={(observer) => new StatusItemPresenter(observer)}
                        />
                    }
                />
                <Route
                    path="followees/:displayedUser"
                    element={
                        <UserItemScroller
                            key={`Followees-${displayedUser!.alias}`}
                            featurePath="/followees"
                            presenterFactory={(observer) => new FolloweePresenter(observer)}
                        />
                    }
                />
                <Route
                    path="followers/:displayedUser"
                    element={
                        <UserItemScroller
                            key={`Followers-${displayedUser!.alias}`}
                            featurePath="/followers"
                            presenterFactory={(observer) => new FollowerPresenter(observer)}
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
