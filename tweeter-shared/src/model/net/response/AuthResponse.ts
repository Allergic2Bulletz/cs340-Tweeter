// AI-assisted: see AI-ATTRIBUTION.md
import { UserDto } from "../../dto/UserDto";
import { TweeterResponse } from "./TweeterResponse";

// Returned by login and register.
export interface AuthResponse extends TweeterResponse {
  readonly user: UserDto;
  readonly token: string;
}
