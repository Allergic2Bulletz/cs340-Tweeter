// AI-assisted: see AI-ATTRIBUTION.md

// Observer for "the server rejected our auth token" (HTTP 401). The network
// layer announces it; the UI decides what to do (UserInfoProvider signs the
// user out). Keeps React and browser code out of the model layer.

type SessionExpiredListener = () => void;

const listeners = new Set<SessionExpiredListener>();

// Returns a function that removes the listener (handy as a useEffect cleanup).
export function onSessionExpired(listener: SessionExpiredListener): () => void {
    listeners.add(listener);
    return () => {
        listeners.delete(listener);
    };
}

export function notifySessionExpired(): void {
    listeners.forEach((listener) => listener());
}
