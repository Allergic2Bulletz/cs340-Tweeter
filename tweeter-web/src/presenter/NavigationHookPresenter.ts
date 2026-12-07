import { AuthToken, User } from "tweeter-shared";
import { UserService } from "../model/service/UserService";
import { Presenter, View } from "./Presenter";

export interface UserNavigationView extends View {
    navigate(path: string): void;
    setDisplayedUser(user: User): void;
}
export class UserNavigationPresenter extends Presenter<UserNavigationView> {
    private _userService: UserService;

    constructor(view: UserNavigationView) {
        super(view);
        this._userService = new UserService();
    }

    public async navigateToUser(targetString: string, authToken: AuthToken, displayedUser: User, featurePath: string) {
        await this.doFailureReportingOperation(
            async () => {
                const alias = this.extractAlias(targetString);
                const toUser = await this.userService.getUser(authToken, alias);

                if (toUser) {
                    if (!toUser.equals(displayedUser!)) {
                        this.view.setDisplayedUser(toUser);
                        this.view.navigate(`${featurePath}/${toUser.alias}`);
                    }
                }
            }
            ,
            "navigate to user"
        );
    }

    private extractAlias(value: string): string {
        const index = value.indexOf("@");
        return value.substring(index);
    }

    protected get userService(): UserService {
        return this._userService;
    }
}
