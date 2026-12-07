import { UserService } from "../../model/service/UserService";
import { AuthPresenter, AuthView } from "./AuthPresenter";

export interface LoginView extends AuthView {}
export class LoginPresenter extends AuthPresenter<LoginView> {
    constructor(view: LoginView) {
        super(view);
        this._userService = new UserService();
    }

    public async logIn(alias: string, password: string, rememberMe: boolean, originalUrl?: string) {
        try {
            this.view.setIsLoading(true);

            const [user, authToken] = await this.userService.login(alias, password);

            this.view.updateUserInfo(user, user, authToken, rememberMe);

            if (!!originalUrl) {
                this.view.navigate(originalUrl);
            } else {
                this.view.navigate(`/feed/${user.alias}`);
            }
        } catch (error) {
            this.view.displayErrorMessage(`Failed to log user in because of exception: ${error}`);
        } finally {
            this.view.setIsLoading(false);
        }
    }

    public checkSubmitButtonStatus(alias: string, password: string): boolean {
        return !alias || !password;
    }
}
