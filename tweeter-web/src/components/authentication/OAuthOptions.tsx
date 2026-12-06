import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { OverlayTrigger, Tooltip } from "react-bootstrap";

interface Props {
  oAuthHeading: string;
  displayInfoMessageWithDarkBackground: (message: string) => void;
}
const OauthOptions = (props: Props) => {
  return (
    <>
      <h1 className="h4 mb-3 fw-normal">Or</h1>
      <h1 className="h5 mb-3 fw-normal">{props.oAuthHeading}</h1>

      <div className="text-center mb-3">
        <button
          type="button"
          className="btn btn-link btn-floating mx-1"
          onClick={() =>
            props.displayInfoMessageWithDarkBackground(
              "Google registration is not implemented.",
            )
          }
        >
          <OverlayTrigger
            placement="top"
            overlay={<Tooltip id="googleTooltip">Google</Tooltip>}
          >
            <FontAwesomeIcon icon={["fab", "google"]} />
          </OverlayTrigger>
        </button>

        <button
          type="button"
          className="btn btn-link btn-floating mx-1"
          onClick={() =>
            props.displayInfoMessageWithDarkBackground(
              "Facebook registration is not implemented.",
            )
          }
        >
          <OverlayTrigger
            placement="top"
            overlay={<Tooltip id="facebookTooltip">Facebook</Tooltip>}
          >
            <FontAwesomeIcon icon={["fab", "facebook"]} />
          </OverlayTrigger>
        </button>

        <button
          type="button"
          className="btn btn-link btn-floating mx-1"
          onClick={() =>
            props.displayInfoMessageWithDarkBackground(
              "Twitter registration is not implemented.",
            )
          }
        >
          <OverlayTrigger
            placement="top"
            overlay={<Tooltip id="twitterTooltip">Twitter</Tooltip>}
          >
            <FontAwesomeIcon icon={["fab", "twitter"]} />
          </OverlayTrigger>
        </button>

        <button
          type="button"
          className="btn btn-link btn-floating mx-1"
          onClick={() =>
            props.displayInfoMessageWithDarkBackground(
              "LinkedIn registration is not implemented.",
            )
          }
        >
          <OverlayTrigger
            placement="top"
            overlay={<Tooltip id="linkedInTooltip">LinkedIn</Tooltip>}
          >
            <FontAwesomeIcon icon={["fab", "linkedin"]} />
          </OverlayTrigger>
        </button>

        <button
          type="button"
          className="btn btn-link btn-floating mx-1"
          onClick={() =>
            props.displayInfoMessageWithDarkBackground(
              "Github registration is not implemented.",
            )
          }
        >
          <OverlayTrigger
            placement="top"
            overlay={<Tooltip id="githubTooltip">GitHub</Tooltip>}
          >
            <FontAwesomeIcon icon={["fab", "github"]} />
          </OverlayTrigger>
        </button>
      </div>
    </>
  );
};

export default OauthOptions;
