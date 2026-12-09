// AI-assisted: see AI-ATTRIBUTION.md
import { StatusDto } from "tweeter-shared";
import { DataPage } from "./DataPage";

// Precomputed feeds. Each feed item stores a copy of the author's name and
// image URL, so a page of a feed needs no other lookups.
export interface FeedDAO {
  // Adds the status to the feed of every owner in ownerAliases.
  putFeedItems(ownerAliases: string[], status: StatusDto): Promise<void>;

  // Newest first. lastItem is the previous page's last status (null for the first page).
  getFeedPage(
    ownerAlias: string,
    pageSize: number,
    lastItem: StatusDto | null,
  ): Promise<DataPage<StatusDto>>;
}
