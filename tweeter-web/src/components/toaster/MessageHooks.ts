import { useContext, useRef, useState } from "react";
import { ToastActionsContext, ToastListContext } from "./ToastContexts";
import { ToastType } from "./Toast";
import { MessageView } from "../../presenter/Presenter"

interface MessageActions {
    displayInfoMessage: (message: string, duration: number, bootstrapClasses?: string) => string;
    displayErrorMessage: (message: string, bootstrapClasses?: string) => string;
    deleteMessage: (messageId: string) => void;
    deleteAllMessages: () => void;
}

export const useMessageActions = (): MessageActions => {
    const { displayToast, deleteToast, deleteAllToasts } = useContext(ToastActionsContext);

    return {
        displayInfoMessage: (message: string, duration: number, bootstrapClasses?: string) =>
            displayToast(ToastType.Info, message, duration, undefined, bootstrapClasses),
        displayErrorMessage: (message: string, bootstrapClasses?: string) => {
            return displayToast(ToastType.Error, message, 0, undefined, bootstrapClasses);
        },
        deleteMessage: deleteToast, // Without any other specification, it will call deleteToast with the provided messageId (pass in the same args)
        deleteAllMessages: deleteAllToasts,
    };
};

export const useMessageList = () => {
    return useContext(ToastListContext);
};

export const useMessageView = (): MessageView => {
    const { displayInfoMessage, displayErrorMessage, deleteMessage } = useMessageActions();
    const lastMessageIdRef = useRef<string | null>(null);

    return {
        displayInfoMessage: (message: string, duration: number, bootstrapClasses?: string): void => {
        lastMessageIdRef.current = displayInfoMessage(message, duration, bootstrapClasses);
    },
        displayErrorMessage,
        clearLastInfoMessage: () => {
            if (lastMessageIdRef.current) deleteMessage(lastMessageIdRef.current);
            lastMessageIdRef.current = null;
    }
    };
};