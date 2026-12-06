import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { OverlayTrigger, Tooltip } from "react-bootstrap";

interface Props {
    oAuthHeading: string;
    displayInfoMessageWithDarkBackground: (message: string) => void;
}
enum IconPlatform {
    Google = "google",
    Facebook = "facebook",
    Twitter = "twitter",
    LinkedIn = "linkedin",
    Github = "github",
}

const OAuth = (props: Props) => {
    const createOAuthButton = (platform: string) => {
        const lower = platform.toLowerCase();
        return (
            <button
                type="button"
                className="btn btn-link btn-floating mx-1"
                onClick={() =>
                    props.displayInfoMessageWithDarkBackground(`${platform} registration is not implemented.`)
                }
            >
                <OverlayTrigger placement="top" overlay={<Tooltip id={`${lower}Tooltip`}>{platform}</Tooltip>}>
                    <FontAwesomeIcon
                        icon={["fab", IconPlatform[platform as keyof typeof IconPlatform]]} // THIS THING IS ANGRY
                    />
                </OverlayTrigger>
            </button>
        );
    };

    return (
        <>
            <h1 className="h4 mb-3 fw-normal">Or</h1>
            <h1 className="h5 mb-3 fw-normal">{props.oAuthHeading}</h1>

            <div className="text-center mb-3">
                {createOAuthButton("Google")}
                {createOAuthButton("Facebook")}
                {createOAuthButton("Twitter")}
                {createOAuthButton("LinkedIn")}
                {createOAuthButton("Github")}
            </div>
        </>
    );
};

export default OAuth;
