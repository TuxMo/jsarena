import { readFileSync } from "node:fs";
import type { Declared } from "../syntax/module/module-values.ts";
import type { AllowlistEntries } from "./allowlist-entries.ts";
import { AllowlistDocument } from "./document/allowlist-document.ts";
import { Placements } from "./placements.ts";
import { ReactAllowances } from "./react-allowances.ts";
export class Allowlist {
  private readonly react: ReactAllowances;
  private readonly placements: Placements;
  constructor(entries: AllowlistEntries) {
    this.react = new ReactAllowances(entries);
    this.placements = new Placements(entries);
  }
  static fromFile(location: string): Allowlist {
    return new Allowlist(new AllowlistDocument(readFileSync(location, "utf8")).entries());
  }
  permits(path: string, declared: Declared): boolean {
    return this.react.permits(path, declared);
  }
  isHook(path: string, name: string): boolean {
    return this.react.isHook(path, name);
  }
  permitsTable(path: string, declared: Declared): boolean {
    return this.placements.permitsTable(path, declared);
  }
  permitsEntry(path: string): boolean {
    return this.placements.permitsEntry(path);
  }
}
