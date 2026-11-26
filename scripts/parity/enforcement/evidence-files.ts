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
    return this.report().status === "match";
  }

  approved(): boolean {
    return this.report().approval === "owner-approved";
  }

  private report(): { readonly status?: string; readonly approval?: string } {
    const text = readFileSync(join(this.folder, "report.json"), "utf8");
    return JSON.parse(text) as { readonly status?: string; readonly approval?: string };
  }
}
