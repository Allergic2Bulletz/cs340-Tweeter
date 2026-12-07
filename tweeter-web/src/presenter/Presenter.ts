export interface View {
    showMessage: (message: string) => void;
}

export abstract class UserItemPresenter<V extends View> {
    private _view: V;

    protected constructor(view: V) {
        this._view = view;
    }

    protected get view() {
        return this._view;
    }
}
