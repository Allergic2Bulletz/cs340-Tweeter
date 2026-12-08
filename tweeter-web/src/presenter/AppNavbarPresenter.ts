import { UserService } from "../model/service/UserService";
import { MessageView, Presenter, View } from "./Presenter";
import type { AuthToken } from "tweeter-shared";

export interface AppNavbarPresenterView extends MessageView {
    clearUserInfo: () => void;
    navigate: (path: string) => void;
}
export class AppNavbarPresenter extends Presenter<AppNavbarPresenterView> {
    public static readonly LOGGING_OUT_MESSAGE = "Logging Out...";
    public static readonly LOG_OUT_DESCRIPTION = "log user out";
    public static readonly LOGIN_PATH = "/login";

    private _userService: UserService;
    public get userService(): UserService {
        return this._userService;
    }
    public constructor(view: AppNavbarPresenterView) {
        super(view);
        // Initialization code here
        this._userService = new UserService();
    }

    public async logOut(authToken: AuthToken) {
        this.view.displayInfoMessage(AppNavbarPresenter.LOGGING_OUT_MESSAGE, 0);

        await this.doFailureReportingOperation(async () => {
            await this.userService.logout(authToken);
            this.view.clearLastInfoMessage();
            this.view.clearUserInfo();
            this.view.navigate(AppNavbarPresenter.LOGIN_PATH);
        }, AppNavbarPresenter.LOG_OUT_DESCRIPTION);
    }
}
