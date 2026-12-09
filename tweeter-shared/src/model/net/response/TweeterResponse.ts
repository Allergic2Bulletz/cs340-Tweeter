// AI-assisted: see AI-ATTRIBUTION.md
// Base type for every response body returned by the server.
export interface TweeterResponse {
  readonly success: boolean;
  readonly message: string | null;
}
