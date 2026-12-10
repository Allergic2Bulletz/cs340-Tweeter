// AI-assisted: see AI-ATTRIBUTION.md
import { StatusDto } from "tweeter-shared";

// The bodies of the two kinds of queue message, sent as JSON.

// A status was just posted; its author's followers' feeds still need it.
export interface PostStatusMessage {
  status: StatusDto;
}

// One job: copy the status into each of these followers' feeds.
export interface UpdateFeedMessage {
  status: StatusDto;
  followerAliases: string[];
}

// Sends the messages that update feeds in the background after a post.
export interface StatusQueueDAO {
  sendPostStatusMessage(status: StatusDto): Promise<void>;
  // Sends one update-feed message per job (list of follower aliases).
  sendUpdateFeedMessages(status: StatusDto, followerAliasJobs: string[][]): Promise<void>;
}
