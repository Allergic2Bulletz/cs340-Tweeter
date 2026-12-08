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

        await this.doFailureReportingOperation(
            async () => {
                await this.userService.logout(authToken);
                this.view.clearLastInfoMessage();
                this.view.clearUserInfo();
                this.view.navigate("/login");
            },
            "log user out"
        );
    }
}
