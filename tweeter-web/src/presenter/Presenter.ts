export interface View {
    displayInfoMessage: (message: string) => void;
    displayErrorMessage: (message: string) => void;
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
