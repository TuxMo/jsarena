import type { StatusFeed } from "./status";
import { useSyncStatus } from "./use-sync-status";

export function SyncStatusText({ feed }: { readonly feed: StatusFeed }) {
  const status = useSyncStatus(feed);
  return (
    <p className="sync-status" role="status" aria-live="polite">
      {status.text()}
    </p>
  );
}
