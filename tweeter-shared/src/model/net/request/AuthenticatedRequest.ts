// AI-assisted: see AI-ATTRIBUTION.md
import { TweeterRequest } from "./TweeterRequest";

// Any request made by a signed-in user. The token identifies the acting user.
export interface AuthenticatedRequest extends TweeterRequest {
  readonly token: string;
}
