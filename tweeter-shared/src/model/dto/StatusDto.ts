// AI-assisted: see AI-ATTRIBUTION.md
import { UserDto } from "./UserDto";

// Segments are not sent: the Status constructor rebuilds them from the post text.
export interface StatusDto {
  readonly post: string;
  readonly user: UserDto;
  readonly timestamp: number;
}
