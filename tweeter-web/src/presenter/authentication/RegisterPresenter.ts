import { Buffer } from "buffer";
import { AuthPresenter, AuthView } from "./AuthPresenter";

export interface RegisterView extends AuthView {
    setImageUrl(url: string): void;
    setImageFileExtension(fileExtension: string): void;
}
export class RegisterPresenter extends AuthPresenter<RegisterView> {
    private _imageBytes: Uint8Array;
    constructor(view: RegisterView) {
        super(view);
        this._imageBytes = new Uint8Array();
    }
    private get imageBytes(): Uint8Array {
        return this._imageBytes;
    }
    private set imageBytes(bytes: Uint8Array) {
        this._imageBytes = bytes;
    }

    public async register(
        firstName: string,
        lastName: string,
        alias: string,
        password: string,
        imageFileExtension: string,
        rememberMe: boolean,
    ) {
        try {
            this.view.setIsLoading(true);

            const imageStringBase64: string = this.imageBytesToBase64(this.imageBytes);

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

    public checkSubmitButtonStatus(
        firstName: string,
        lastName: string,
        alias: string,
        password: string,
        imageUrl: string,
        imageFileExtension: string,
    ): boolean {
        return !firstName || !lastName || !alias || !password || !imageUrl || !imageFileExtension;
    }

    // Could this be stored internally instead of sending it back up to the view?
    public handleImageFile(file: File | undefined) {
        if (file) {
            this.view.setImageUrl(URL.createObjectURL(file));

            const reader = new FileReader();
            reader.onload = (event: ProgressEvent<FileReader>) => {
                const imageStringBase64 = event.target?.result as string;

                // Remove unnecessary file metadata from the start of the string.
                const imageStringBase64BufferContents = imageStringBase64.split("base64,")[1];

                const bytes: Uint8Array = Buffer.from(imageStringBase64BufferContents, "base64");

                this.imageBytes = bytes;
            };
            reader.readAsDataURL(file);

            // Set image file extension (and move to a separate method)
            const fileExtension = this.getFileExtension(file);
            if (fileExtension) {
                this.view.setImageFileExtension(fileExtension);
            }
        } else {
            this.view.setImageUrl("");
            this.imageBytes = new Uint8Array();
            this.view.setImageFileExtension("");
        }
    }

    private imageBytesToBase64(imageBytes: Uint8Array): string {
        return Buffer.from(imageBytes).toString("base64");
    }

    private getFileExtension(file: File): string | undefined {
        return file.name.split(".").pop();
    }
}
