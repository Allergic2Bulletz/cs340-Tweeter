// AI-assisted: see AI-ATTRIBUTION.md
import { PostStatusMessage } from "../../model/dao/StatusQueueDAO";
import { FollowService } from "../../model/service/FollowService";
import { daoFactory } from "../DAOConfig";
import { forEachRecord, SqsEvent } from "./SqsEvent";

// Triggered by the post-status queue: turns each new status into update-feed jobs.
export const handler = async (event: SqsEvent): Promise<void> => {
  const followService = new FollowService(daoFactory);
  await forEachRecord<PostStatusMessage>(event, (message) =>
    followService.queueFeedUpdates(message.status),
  );
};
