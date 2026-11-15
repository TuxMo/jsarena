import type { AllowedNameEntry } from "../allowed-name.ts";
import type { AllowlistEntries } from "../allowlist-entries.ts";
import type { EntryPointsEntry } from "../entry-points.ts";
import type { TablesEntry } from "../tables.ts";
import { JsonRecord } from "./json-record.ts";
export class AllowlistDocument {
  private static readonly ROOT = "allowlist";
  private readonly text: string;
  constructor(text: string) {
    this.text = text;
  }
  entries(): AllowlistEntries {
    const root = new JsonRecord(JSON.parse(this.text), AllowlistDocument.ROOT);
    root.exactly(["components", "hooks", "entryPoints", "tables"]);
    return {
      components: this.named(root.record("components"), "components"),
      hooks: this.named(root.record("hooks"), "hooks"),
      entryPoints: this.entryPoint(root.record("entryPoints")),
      tables: this.tables(root.record("tables")),
    };
  }
  private named(entry: JsonRecord, section: string): AllowedNameEntry {
    const exact = entry.exactly(["path", "name"]);
    return {
      path: this.pattern(exact, section, "path"),
      name: this.pattern(exact, section, "name"),
    };
  }
  private entryPoint(entry: JsonRecord): EntryPointsEntry {
    return { path: this.pattern(entry.exactly(["path"]), "entryPoints", "path") };
  }
  private tables(entry: JsonRecord): TablesEntry {
    return { path: this.pattern(entry.exactly(["path"]), "tables", "path") };
  }
  private pattern(entry: JsonRecord, section: string, key: string): string {
    const source = entry.text(key);
    return this.compiled(source, `${AllowlistDocument.ROOT}.${section}.${key}`);
  }
  private compiled(source: string, label: string): string {
    try {
      RegExp(source);
      return source;
    } catch {
      throw new Error(`${label} is not a valid pattern`);
    }
  }
}
