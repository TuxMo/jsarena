import { join } from "node:path";
import { EvidenceFiles } from "./evidence-files.ts";

export class EvidenceRequirement {
  private readonly evidenceLabel: string;
  constructor(identity: string) {
    const [reference = ""] = identity.split(":");
    const [viewport = "", page = ""] = reference.split("/");
    this.evidenceLabel = `${page}/${viewport}/signed-out`;
  }

  required(): boolean {
    return !this.evidenceLabel.includes("monster-lab-concept");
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
    return this.approvalViolations(files);
  }

  private approvalViolations(files: EvidenceFiles): readonly string[] {
    if (!files.approved()) {
      return [`Unapproved: ${this.label()}`];
    }
    return [];
  }

  private folder(root: string): string {
    return join(root, "artifacts/parity", this.evidenceLabel);
  }

  private label(): string {
    return this.evidenceLabel;
  }
}
