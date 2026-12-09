// AI-assisted: see AI-ATTRIBUTION.md
import { UserDto } from "../../dto/UserDto";
import { AuthenticatedRequest } from "./AuthenticatedRequest";

// A request about one user: follower/followee counts, follow, unfollow.
export interface UserRequest extends AuthenticatedRequest {
  readonly user: UserDto;
}
