// AI-assisted: see AI-ATTRIBUTION.md

// One page of results from a DAO, and whether more pages follow.
// hasMore can be true even when the next page turns out to be empty.
export type DataPage<T> = [items: T[], hasMore: boolean];
