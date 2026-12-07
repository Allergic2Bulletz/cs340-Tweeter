import "./PostStatus.css";
import { useState, useRef } from "react";
import { useUserInfo } from "../userInfo/UserInfoHooks";
import { AuthToken, Status } from "tweeter-shared";
import { useMessageActions } from "../toaster/MessageHooks";
import { PostStatusView, PostStatusPresenter } from "../../presenter/PostStatusPresenter";

interface Props {
    presenter?: PostStatusPresenter;
}
const PostStatus = (props: Props) => {
    const { displayInfoMessage, displayErrorMessage, deleteMessage } = useMessageActions();

    const { currentUser, authToken } = useUserInfo();
    const [post, setPost] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    // keeps track of the toast ID for the posting status message
    const postingStatusToastId = useRef<string | null>(null);
    const observer: PostStatusView = {
        setIsLoading: setIsLoading,
        setPost: setPost,
        displayErrorMessage: displayErrorMessage,
        deleteLastMessage: () => {
            if (!postingStatusToastId.current) return;
            deleteMessage(postingStatusToastId.current);
            postingStatusToastId.current = null;
        },
        displayInfoMessage: (message: string, duration: number) => {
            postingStatusToastId.current = displayInfoMessage(message, duration);
        },
    };

    const presenterRef = useRef<PostStatusPresenter | null>(null);
    if (!presenterRef.current && props.presenter) {
        presenterRef.current = props.presenter;
    } else if (!presenterRef.current) {
        presenterRef.current = new PostStatusPresenter(observer);
    }

    const submitPost = async (event: React.MouseEvent) => {
        event.preventDefault();
        presenterRef.current!.submitPost(post, currentUser!, authToken!);
    };

    const clearPost = (event: React.MouseEvent) => {
        event.preventDefault();
        setPost("");
    };

    const submitButtonDisabled = presenterRef.current!.checkButtonStatus(post, currentUser, authToken, isLoading);

    return (
        <form>
            <div className="form-group mb-3">
                <textarea
                    className="form-control"
                    id="postStatusTextArea"
                    rows={10}
                    placeholder="What's on your mind?"
                    value={post}
                    onChange={(event) => {
                        setPost(event.target.value);
                    }}
                />
            </div>
            <div className="form-group">
                <button
                    id="postStatusButton"
                    className="btn btn-md btn-primary me-1"
                    type="button"
                    disabled={submitButtonDisabled}
                    style={{ width: "8em" }}
                    onClick={submitPost}
                >
                    {isLoading ? (
                        <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                    ) : (
                        <div>Post Status</div>
                    )}
                </button>
                <button
                    id="clearStatusButton"
                    className="btn btn-md btn-secondary"
                    type="button"
                    disabled={submitButtonDisabled}
                    onClick={clearPost}
                >
                    Clear
                </button>
            </div>
        </form>
    );
};

export default PostStatus;
