// AI-assisted: see AI-ATTRIBUTION.md
import { UserDto } from "tweeter-shared";

// Everything stored about a user. passwordHash never leaves the server.
export interface UserRecord {
  readonly user: UserDto;
  readonly passwordHash: string;
  readonly followerCount: number;
  readonly followeeCount: number;
}

export interface UserDAO {
  getUser(alias: string): Promise<UserRecord | null>;

  // Looks up several users at once, returned in the order of aliases.
  // Aliases with no user are skipped.
  getUsers(aliases: string[]): Promise<UserDto[]>;

  // Creates a user with both follow counts at 0.
  // Throws ItemAlreadyExistsError if the alias is taken.
  createUser(user: UserDto, passwordHash: string): Promise<void>;

  // Adds the deltas (which may be negative) to the user's counts in one atomic update.
  adjustFollowCounts(alias: string, followerDelta: number, followeeDelta: number): Promise<void>;
}
