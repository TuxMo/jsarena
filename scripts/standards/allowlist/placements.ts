import type { Declared } from "../syntax/module/module-values.ts";
import type { AllowlistEntries } from "./allowlist-entries.ts";
import { EntryPoints } from "./entry-points.ts";
import { Tables } from "./tables.ts";
export class Placements {
  private readonly entryPoints: EntryPoints;
  private readonly tables: Tables;
  constructor(entries: AllowlistEntries) {
    this.entryPoints = new EntryPoints(entries.entryPoints);
    this.tables = new Tables(entries.tables);
  }
  permitsEntry(path: string): boolean {
    return this.entryPoints.permits(path);
  }
  permitsTable(path: string, declared: Declared): boolean {
    return this.tables.permits(path, declared);
  }
}
