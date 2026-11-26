import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

export class RecordedRequirement {
  private readonly label: string;
  constructor(label: string) {
    this.label = label;
  }

  violations(root: string): readonly string[] {
    const folder = join(root, "artifacts/parity", this.label);
    const missing = this.missing(folder);
    if (missing.length > 0) {
      return missing;
    }
    return this.statusViolations(folder);
  }

  private missing(folder: string): readonly string[] {
    const names = ["actual.png", "report.json"];
    const absent = names.filter((name) => !existsSync(join(folder, name)));
    return absent.map((name) => `Missing artifact: ${this.label}/${name}`);
  }

  private statusViolations(folder: string): readonly string[] {
    const text = readFileSync(join(folder, "report.json"), "utf8");
    const report = JSON.parse(text) as { readonly status?: string };
    if (report.status === "match") {
      return [];
    }
    return [`Mismatch: ${this.label}`];
  }
}
