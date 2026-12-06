import "./App.css";
import { useUserInfo } from "./components/userInfo/UserInfoHooks";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import Login from "./components/authentication/login/Login";
import Register from "./components/authentication/register/Register";
import MainLayout from "./components/mainLayout/MainLayout";
import Toaster from "./components/toaster/Toaster";
import UserItemScroller from "./components/mainLayout/UserScroller";
import StatusScroller from "./components/mainLayout/StatusScroller";
import { FolloweePresenter } from "./presenter/FolloweePresenter";
import { FollowerPresenter } from "./presenter/FollowerPresenter";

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
                    element={<StatusScroller key={`Feed-${displayedUser!.alias}`} kind="Feed" />}
                />
                <Route
                    path="story/:displayedUser"
                    element={<StatusScroller key={`Story-${displayedUser!.alias}`} kind="Story" />}
                />
                <Route
                    path="followees/:displayedUser"
                    element={
                        <UserItemScroller
                            key={`Followees-${displayedUser!.alias}`}
                            featurePath="/followees"
                            presenterFactory={(listener) => new FollowerPresenter(listener)}
                        />
                    }
                />
                <Route
                    path="followers/:displayedUser"
                    element={
                        <UserItemScroller
                            key={`Followers-${displayedUser!.alias}`}
                            featurePath="/followers"
                            presenterFactory={(listener) => new FolloweePresenter(listener)}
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
