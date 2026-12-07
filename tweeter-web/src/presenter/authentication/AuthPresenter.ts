import { AuthToken, User } from "tweeter-shared";
import { UserService } from "../../model/service/UserService";
import { View, Presenter } from "../Presenter";

export interface AuthView extends View {
    setIsLoading(isLoading: boolean): void;
    navigate(url: string): void;
    updateUserInfo(user: User, authUser: User, authToken: AuthToken, rememberMe: boolean): void;
}
export class AuthPresenter<V extends AuthView> extends Presenter<V> {
    protected _userService: UserService;
    constructor(view: V) {
        super(view);
        this._userService = new UserService();
    }

    protected get userService(): UserService {
        return this._userService;
    }
}
