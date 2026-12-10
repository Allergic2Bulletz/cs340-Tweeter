// AI-assisted: see AI-ATTRIBUTION.md
import { UpdateFeedMessage } from "../../model/dao/StatusQueueDAO";
import { FeedService } from "../../model/service/FeedService";
import { daoFactory } from "../DAOConfig";
import { forEachRecord, SqsEvent } from "./SqsEvent";

// Triggered by the update-feed queue: writes each job's feed items.
export const handler = async (event: SqsEvent): Promise<void> => {
  const feedService = new FeedService(daoFactory);
  await forEachRecord<UpdateFeedMessage>(event, (message) =>
    feedService.updateFeeds(message.status, message.followerAliases),
  );
};
