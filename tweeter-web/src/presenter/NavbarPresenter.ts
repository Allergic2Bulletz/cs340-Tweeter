import { UserService } from "../model/service/UserService";
import { MessageView, Presenter, View } from "./Presenter";
import type { AuthToken } from "tweeter-shared";

export interface NavbarView extends MessageView {
    clearUserInfo: () => void;
    navigate: (path: string) => void;
}
export class NavbarPresenter extends Presenter<NavbarView> {
    private _userService: UserService;
    public get userService(): UserService {
        return this._userService;
    }
    private _authToken: AuthToken | null = null;
    public set authToken(authToken: AuthToken | null) {
        this._authToken = authToken;
    }
    public get authToken(): AuthToken | null {
        return this._authToken;
    }

    public constructor(view: NavbarView) {
        super(view);
        // Initialization code here
        this._userService = new UserService();
    }

    logOut = async () => {
        const loggingOutToastId = this.view.displayInfoMessage("Logging Out...", 0);

        try {
            await this.logout(this.authToken!);

            this.view.deleteMessage(loggingOutToastId);
            this.view.clearUserInfo();
            this.view.navigate("/login");
        } catch (error) {
            this.view.displayErrorMessage(`Failed to log user out because of exception: ${error}`);
        }
    };

    public async logout(authToken: AuthToken): Promise<void> {
        await this.userService.logout(authToken);
    }
}
