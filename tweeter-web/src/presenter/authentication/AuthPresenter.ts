import { UserService } from "../../model/service/UserService";
import { View, Presenter } from "../Presenter";

export interface AuthView extends View {
    setIsLoading(isLoading: boolean): void;
    navigate(url: string): void;
    updateUserInfo(user: any, authUser: any, authToken: any, rememberMe: boolean): void;
}
export class AuthPresenter extends Presenter<AuthView> {
    protected _userService: UserService;
    constructor(view: AuthView) {
        super(view);
        this._userService = new UserService();
    }

    protected get userService(): UserService {
        return this._userService;
    }
}
