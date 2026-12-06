import "./App.css";
import { useUserInfoContext } from "./components/userInfo/useUserInfoActions";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import Login from "./components/authentication/login/Login";
import Register from "./components/authentication/register/Register";
import MainLayout from "./components/mainLayout/MainLayout";
import Toaster from "./components/toaster/Toaster";
import ConnectionScroller from "./components/mainLayout/ConnectionScroller";
import StatusScroller from "./components/mainLayout/StatusScroller";

const App = () => {
    const { currentUser, authToken } = useUserInfoContext();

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
    const { displayedUser } = useUserInfoContext();

    return (
        <Routes>
            <Route element={<MainLayout />}>
                <Route index element={<Navigate to={`/feed/${displayedUser!.alias}`} />} />
                <Route path="feed/:displayedUser" element={<StatusScroller kind="Feed" />} />
                <Route path="story/:displayedUser" element={<StatusScroller kind="Story" />} />
                <Route path="followees/:displayedUser" element={<ConnectionScroller kind="Followees" />} />
                <Route path="followers/:displayedUser" element={<ConnectionScroller kind="Followers" />} />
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
