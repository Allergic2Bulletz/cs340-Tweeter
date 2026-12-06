import { Link } from "react-router-dom";
import { User, Status } from "tweeter-shared";
import { useNavigateToUser } from "../hooks/NavigationHooks";
import Post from "./Post";

// Technically we only need the Status object and the featurePath.
interface Props {
    user: User;
    featurePath: string;
    formattedDate: string;
    status: Status;
}

const StatusItem = (props: Props) => {
    const navigateToUser = useNavigateToUser(props.featurePath);
    return (
        <div className="col bg-light mx-0 px-0">
            <div className="container px-0">
                <div className="row mx-0 px-0">
                    <div className="col-auto p-3">
                        <img src={props.user.imageUrl} className="img-fluid" width="80" alt="Posting user" />
                    </div>
                    <div className="col">
                        <h2>
                            <b>
                                {props.user.firstName} {props.user.lastName}
                            </b>{" "}
                            -{" "}
                            <Link
                                to={`${props.featurePath}/${props.user.alias}`}
                                onClick={(event) => navigateToUser.navigateToUser(event)}
                            >
                                {props.user.alias}
                            </Link>
                        </h2>
                        {props.formattedDate}
                        <br />
                        <Post status={props.status} featurePath={props.featurePath} />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default StatusItem;
