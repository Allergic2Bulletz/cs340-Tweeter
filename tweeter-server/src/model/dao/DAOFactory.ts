// AI-assisted: see AI-ATTRIBUTION.md
import { AuthTokenDAO } from "./AuthTokenDAO";
import { FeedDAO } from "./FeedDAO";
import { FollowDAO } from "./FollowDAO";
import { ImageDAO } from "./ImageDAO";
import { StatusQueueDAO } from "./StatusQueueDAO";
import { StoryDAO } from "./StoryDAO";
import { UserDAO } from "./UserDAO";

// Abstract factory: services ask it for DAOs and never know which database
// implementation they get. The concrete factory is chosen in one place
// (src/lambda/DAOConfig.ts).
export interface DAOFactory {
  createUserDAO(): UserDAO;
  createAuthTokenDAO(): AuthTokenDAO;
  createFollowDAO(): FollowDAO;
  createStoryDAO(): StoryDAO;
  createFeedDAO(): FeedDAO;
  createImageDAO(): ImageDAO;
  createStatusQueueDAO(): StatusQueueDAO;
}
