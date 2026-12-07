import { UserService } from "../../model/service/UserService";
import { View, Presenter } from "../Presenter";
import { Buffer } from "buffer";
import { AuthPresenter, AuthView } from "./AuthPresenter";

export class RegisterPresenter extends AuthPresenter {
    constructor(view: AuthView) {
        super(view);
        this._userService = new UserService();
    }

    public async register(
        firstName: string,
        lastName: string,
        alias: string,
        password: string,
        imageBytes: Uint8Array,
        imageFileExtension: string,
        rememberMe: boolean,
    ) {
        try {
            this.view.setIsLoading(true);

            const imageStringBase64: string = this.imageBytesToBase64(imageBytes);

            const [user, authToken] = await this.userService.register(
                firstName,
                lastName,
                alias,
                password,
                imageStringBase64,
                imageFileExtension,
            );

            this.view.updateUserInfo(user, user, authToken, rememberMe);
            this.view.navigate(`/feed/${user.alias}`);
        } catch (error) {
            this.view.displayErrorMessage(`Failed to register user because of exception: ${error}`);
        } finally {
            this.view.setIsLoading(false);
        }
    }

    private imageBytesToBase64(imageBytes: Uint8Array): string {
        return Buffer.from(imageBytes).toString("base64");
    }
}
