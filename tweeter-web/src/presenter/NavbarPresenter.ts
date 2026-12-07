import { UserService } from "../model/service/UserService";
import { MessageView, Presenter, View } from "./Presenter";
import type { AuthToken } from "tweeter-shared";

export interface NavbarView extends MessageView {
    clearUserInfo: () => void;
    navigate: (path: string) => void;
}
export class NavbarPresenter extends Presenter<NavbarView> {
    private _userService: UserService;
    protected get userService(): UserService {
        return this._userService;
    }
    public constructor(view: NavbarView) {
        super(view);
        // Initialization code here
        this._userService = new UserService();
    }

    public async logOut(authToken: AuthToken) {
        this.view.displayInfoMessage("Logging Out...", 0);

        try {
            await this.userService.logout(authToken);

            this.view.deleteLastMessage();
            this.view.clearUserInfo();
            this.view.navigate("/login");
        } catch (error) {
            this.view.displayErrorMessage(`Failed to log user out because of exception: ${error}`);
        }
    }
}
