export interface View {
    displayErrorMessage: (message: string) => void;
}
export interface MessageView extends View {
    displayInfoMessage: (message: string, duration: number) => void;
    clearLastInfoMessage: () => void;
}

export abstract class Presenter<V extends View> {
    private _view: V;

    protected constructor(view: V) {
        this._view = view;
    }

    protected get view() {
        return this._view;
    }

    protected async doFailureReportingOperation(
        operation: () => Promise<void>, // just a promise that performs something without returning a value
        description: string,
        finalOperation?: () => Promise<void> | void
    ): Promise<void> {
        try {
            await operation();
        } catch (error) {
            this.view.displayErrorMessage(`Failed to ${description} because of exception: ${error}`);
        } finally {
            await finalOperation?.()
        }
    }
}
