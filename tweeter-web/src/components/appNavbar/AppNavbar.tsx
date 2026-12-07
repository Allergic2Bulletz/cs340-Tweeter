import "./AppNavbar.css";
import { useUserInfoActions, useUserInfo } from "../userInfo/UserInfoHooks";
import { useMessageActions } from "../toaster/MessageHooks";
import { Container, Nav, Navbar } from "react-bootstrap";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import Image from "react-bootstrap/Image";
import { AuthToken } from "tweeter-shared";
import { NavbarPresenter, NavbarView } from "../../presenter/NavbarPresenter";
import { useRef } from "react";

const navBarLinks = [
    { path: "/feed/", label: "Feed" },
    { path: "/story/", label: "Story" },
    { path: "/followees/", label: "Followees" },
    { path: "/followers/", label: "Followers" },
];

const AppNavbar = () => {
    const location = useLocation();

    const { clearUserInfo } = useUserInfoActions();
    const { authToken, displayedUser } = useUserInfo();
    const navigate = useNavigate();
    const { displayInfoMessage, displayErrorMessage, deleteMessage } = useMessageActions();

    const observer: NavbarView = {} as NavbarView;

    const presenterRef = useRef<NavbarPresenter<NavbarView> | null>(null);
    if (!presenterRef.current) {
        presenterRef.current = new NavbarPresenter<NavbarView>(observer);
    }
    const logOut = async () => {
        presenterRef.current!.logOut();
    };
    const logout = async (authToken: AuthToken): Promise<void> => {
        // Pause so we can see the logging out message. Delete when the call to the server is implemented.
        await presenterRef.current!.logout();
    };

    const linkClassName = (path: string) => (location.pathname.startsWith(path) ? "nav-link active" : "nav-link");
    const renderNavLinks = () =>
        navBarLinks.map(({ path, label }) => (
            <Nav.Item key={path}>
                <NavLink to={`${path}${displayedUser!.alias}`} className={() => linkClassName(path)}>
                    {label}
                </NavLink>
            </Nav.Item>
        ));

    return (
        <Navbar collapseOnSelect className="mb-4" expand="md" bg="primary" variant="dark">
            <Container>
                <Navbar.Brand>
                    <div className="d-flex flex-row">
                        <div className="p-2">
                            <NavLink className="brand-link" to="/">
                                <Image src={"/bird-white-32.png"} alt="" />
                            </NavLink>
                        </div>
                        <div id="brand-title" className="p-3">
                            <NavLink className="brand-link" to="/">
                                <b>Tweeter</b>
                            </NavLink>
                        </div>
                    </div>
                </Navbar.Brand>
                <Navbar.Toggle aria-controls="responsive-navbar-nav" />
                <Navbar.Collapse id="responsive-navbar-nav">
                    <Nav className="ml-auto">
                        {renderNavLinks()}
                        <Nav.Item>
                            <NavLink
                                id="logout"
                                onClick={logOut}
                                to={location.pathname}
                                className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}
                            >
                                Logout
                            </NavLink>
                        </Nav.Item>
                    </Nav>
                </Navbar.Collapse>
            </Container>
        </Navbar>
    );
};

export default AppNavbar;
