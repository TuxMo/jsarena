import type { EntryPointsEntry } from "./entry-points.ts";
import type { ReactEntries } from "./react-allowances.ts";
import type { TablesEntry } from "./tables.ts";
export interface AllowlistEntries extends ReactEntries {
  readonly entryPoints: EntryPointsEntry;
  readonly tables: TablesEntry;
}
