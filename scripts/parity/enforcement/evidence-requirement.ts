import { join } from "node:path";
import { EvidenceFiles } from "./evidence-files.ts";

export class EvidenceRequirement {
  private readonly identity: string;
  constructor(identity: string) {
    this.identity = identity;
  }

  required(): boolean {
    return !this.identity.includes("monster-lab-concept");
  }

  violations(root: string): readonly string[] {
    const files = new EvidenceFiles(this.folder(root));
    const missing = this.missingViolations(files);
    if (missing.length > 0) {
      return missing;
    }
    return this.matchViolations(files);
  }

  private missingViolations(files: EvidenceFiles): readonly string[] {
    const missing = files.missing();
    return missing.map((name) => `Missing artifact: ${this.label()}/${name}`);
  }

  private matchViolations(files: EvidenceFiles): readonly string[] {
    if (!files.matches()) {
      return [`Mismatch: ${this.label()}`];
    }
    return [];
  }

  private folder(root: string): string {
    const [viewport, page] = this.parts();
    return join(root, "artifacts/parity", page, viewport, "signed-out");
  }

  private label(): string {
    const [viewport, page] = this.parts();
    return `${page}/${viewport}/signed-out`;
  }

  private parts(): readonly [string, string] {
    const [reference = ""] = this.identity.split(":");
    const [viewport = "", page = ""] = reference.split("/");
    return [viewport, page];
  }
}
