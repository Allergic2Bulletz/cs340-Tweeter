// AI-assisted: see AI-ATTRIBUTION.md
import { TweeterResponse } from "./TweeterResponse";

// T is the DTO type of the items being paged (UserDto or StatusDto).
export interface PagedItemResponse<T> extends TweeterResponse {
  readonly items: T[] | null;
  readonly hasMore: boolean;
}
