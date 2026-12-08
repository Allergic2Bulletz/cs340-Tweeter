import { useRef } from "react";

export const usePresenter = <PresenterType>(presenterFactory: () => PresenterType, injected?: PresenterType): PresenterType => {
    const presenterRef = useRef<PresenterType | null>(null);
    if (!presenterRef.current) {
        presenterRef.current = injected ?? presenterFactory();
    }
    return presenterRef.current;
}