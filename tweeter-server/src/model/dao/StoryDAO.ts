// AI-assisted: see AI-ATTRIBUTION.md
import { StatusDto } from "tweeter-shared";
import { DataPage } from "./DataPage";

// A status as stored in its author's story. Every item in a story has the
// same author, so the service attaches the author's UserDto once per page.
export interface StoryItem {
  readonly post: string;
  readonly timestamp: number;
}

export interface StoryDAO {
  putStatus(status: StatusDto): Promise<void>;

  // Newest first. lastTimestamp is the timestamp of the previous page's last item.
  getStoryPage(
    authorAlias: string,
    pageSize: number,
    lastTimestamp: number | null,
  ): Promise<DataPage<StoryItem>>;
}
