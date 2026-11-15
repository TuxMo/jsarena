import { useServices } from "../../services/services";
import { SyncStatusText } from "../sync-status";

export function CurrentStatus() {
  const { syncStatus } = useServices();
  return <SyncStatusText feed={syncStatus} />;
}
