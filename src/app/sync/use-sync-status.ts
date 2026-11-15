import { useSyncExternalStore } from "react";
import type { StatusFeed, SyncStatus } from "./status";

export function useSyncStatus(feed: StatusFeed): SyncStatus {
  return useSyncExternalStore(
    (listener) => feed.subscribe(listener),
    () => feed.current(),
  );
}
