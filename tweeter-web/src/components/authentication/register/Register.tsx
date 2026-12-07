import "./Register.css";
import "bootstrap/dist/css/bootstrap.css";
import { useUserInfoActions } from "../../userInfo/UserInfoHooks";
import { ChangeEvent, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthToken, FakeData, User } from "tweeter-shared";
import { AuthView } from "../../../presenter/authentication/AuthPresenter";
import { RegisterPresenter } from "../../../presenter/authentication/RegisterPresenter";
import AuthFormWrapper from "../AuthFormWrapper";
import AuthFields from "../AuthenticationFields";
import { useMessageActions } from "../../toaster/MessageHooks";
import { Buffer } from "buffer";

const Register = () => {
    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [alias, setAlias] = useState("");
    const [password, setPassword] = useState("");
    const [imageBytes, setImageBytes] = useState<Uint8Array>(new Uint8Array());
    const [imageUrl, setImageUrl] = useState<string>("");
    const [imageFileExtension, setImageFileExtension] = useState<string>("");
    const [rememberMe, setRememberMe] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const navigate = useNavigate();
    const { updateUserInfo } = useUserInfoActions();
    const { displayErrorMessage } = useMessageActions();

    const checkSubmitButtonStatus = (): boolean => {
        return !firstName || !lastName || !alias || !password || !imageUrl || !imageFileExtension;
    };
    const observer: AuthView = {
        setIsLoading(isLoading: boolean): void {
            setIsLoading(isLoading);
        },
        navigate(url: string): void {
            navigate(url);
        },
        updateUserInfo(user: any, authUser: any, authToken: any, rememberMe: boolean): void {
            updateUserInfo(user, authUser, authToken, rememberMe);
        },
        displayErrorMessage(message: string): void {
            displayErrorMessage(message);
        },
    };

    const presenterRef = useRef<RegisterPresenter | null>(null);
    if (!presenterRef.current) {
        presenterRef.current = new RegisterPresenter(observer);
    }

    const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        handleImageFile(file);
    };

    const handleImageFile = (file: File | undefined) => {
        if (file) {
            setImageUrl(URL.createObjectURL(file));

            const reader = new FileReader();
            reader.onload = (event: ProgressEvent<FileReader>) => {
                const imageStringBase64 = event.target?.result as string;

                // Remove unnecessary file metadata from the start of the string.
                const imageStringBase64BufferContents = imageStringBase64.split("base64,")[1];

                const bytes: Uint8Array = Buffer.from(imageStringBase64BufferContents, "base64");

                setImageBytes(bytes);
            };
            reader.readAsDataURL(file);

            // Set image file extension (and move to a separate method)
            const fileExtension = getFileExtension(file);
            if (fileExtension) {
                setImageFileExtension(fileExtension);
            }
        } else {
            setImageUrl("");
            setImageBytes(new Uint8Array());
        }
    };

    const getFileExtension = (file: File): string | undefined => {
        return file.name.split(".").pop();
    };

    const registerOnEnter = (event: React.KeyboardEvent<HTMLElement>) => {
        if (event.key == "Enter" && !checkSubmitButtonStatus()) {
            doRegister();
        }
    };

    const doRegister = async () => {
        await presenterRef.current!.register(
            firstName,
            lastName,
            alias,
            password,
            imageBytes,
            imageFileExtension,
            rememberMe,
        );
    };

    const inputFieldFactory = () => {
        return (
            <>
                <div className="form-floating">
                    <input
                        type="text"
                        className="form-control"
                        size={50}
                        id="firstNameInput"
                        placeholder="First Name"
                        onKeyDown={registerOnEnter}
                        onChange={(event) => setFirstName(event.target.value)}
                    />
                    <label htmlFor="firstNameInput">First Name</label>
                </div>
                <div className="form-floating">
                    <input
                        type="text"
                        className="form-control"
                        size={50}
                        id="lastNameInput"
                        placeholder="Last Name"
                        onKeyDown={registerOnEnter}
                        onChange={(event) => setLastName(event.target.value)}
                    />
                    <label htmlFor="lastNameInput">Last Name</label>
                </div>
                <AuthFields setAlias={setAlias} setPassword={setPassword} onEnterCallback={registerOnEnter} />
                <div className="form-floating mb-3">
                    <input
                        type="file"
                        className="d-inline-block py-5 px-4 form-control bottom"
                        id="imageFileInput"
                        onKeyDown={registerOnEnter}
                        onChange={handleFileChange}
                    />
                    {imageUrl.length > 0 && (
                        <>
                            <label htmlFor="imageFileInput">User Image</label>
                            <img src={imageUrl} className="img-thumbnail" alt=""></img>
                        </>
                    )}
                </div>
            </>
        );
    };

    return (
        <AuthFormWrapper
            authKind="register"
            inputFieldFactory={inputFieldFactory}
            setRememberMe={setRememberMe}
            submitButtonDisabled={checkSubmitButtonStatus}
            isLoading={isLoading}
            onSubmit={doRegister}
        />
    );
};

export default Register;
