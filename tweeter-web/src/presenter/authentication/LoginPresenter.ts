import { AuthPresenter, AuthView } from "./AuthPresenter";

export interface LoginView extends AuthView {}
export class LoginPresenter extends AuthPresenter<LoginView> {
    constructor(view: LoginView) {
        super(view);
    }

    public async logIn(alias: string, password: string, rememberMe: boolean, originalUrl?: string) {
        await this.doAuthentication(
            () => this.userService.login(alias, password),
            (user) => originalUrl || `/feed/${user.alias}`,
            rememberMe,
            "log user in"
        );
    }

    public checkSubmitButtonStatus(alias: string, password: string): boolean {
        return !alias || !password;
    }
}
