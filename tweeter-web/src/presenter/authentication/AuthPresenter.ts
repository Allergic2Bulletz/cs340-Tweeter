import { AuthToken, User } from "tweeter-shared";
import { UserService } from "../../model/service/UserService";
import { View, Presenter } from "../Presenter";

export interface AuthView extends View {
    setIsLoading(isLoading: boolean): void;
    navigate(url: string): void;
    updateUserInfo(user: User, authUser: User, authToken: AuthToken, rememberMe: boolean): void;
}
export class AuthPresenter<V extends AuthView> extends Presenter<V> {
    private _userService: UserService;
    constructor(view: V) {
        super(view);
        this._userService = new UserService();
    }

    protected get userService(): UserService {
        return this._userService;
    }

    protected async doAuthentication(authenticate: () => Promise<[User, AuthToken]>, getPostAuthURL: (user: User) => string, rememberMe: boolean, description: string) {
        await this.doFailureReportingOperation( async () => {
                this.view.setIsLoading(true);
                const [user, authToken] = await authenticate();
                this.view.updateUserInfo(user, user, authToken, rememberMe);
                this.view.navigate(getPostAuthURL(user)); // wildcard URL redirects to login and we want to handle that + normal redirect to feed
            },
            description,
            () => {
                this.view.setIsLoading(false);
            }
        );
    }
}
