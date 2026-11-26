import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

export class EvidenceFiles {
  private readonly folder: string;
  constructor(folder: string) {
    this.folder = folder;
  }

  missing(): readonly string[] {
    const names = ["actual.png", "side-by-side.png", "overlay.png", "diff.png", "report.json"];
    return names.filter((name) => !existsSync(join(this.folder, name)));
  }

  matches(): boolean {
    const text = readFileSync(join(this.folder, "report.json"), "utf8");
    const report = JSON.parse(text) as { readonly status?: string };
    return report.status === "match";
  }
}
