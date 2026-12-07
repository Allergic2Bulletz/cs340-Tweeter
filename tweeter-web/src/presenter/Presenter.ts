export interface View {
    displayErrorMessage: (message: string) => string;
}
export interface MessageView extends View {
    displayInfoMessage: (message: string, duration?: number) => string;
    deleteMessage: (messageId: string) => void;
}

export abstract class Presenter<V extends View> {
    private _view: V;

    protected constructor(view: V) {
        this._view = view;
    }

    protected get view() {
        return this._view;
    }
}
