import { RecordedRequirement } from "./recorded-requirement.ts";

export class RecordedRequirements {
  private static readonly LABELS = [
    "shell/desktop/signed-out",
    "shell/desktop/signed-in-handle",
    "shell/desktop/signed-in-no-handle",
    "shell/desktop/idle",
    "shell/desktop/synced",
    "shell/desktop/syncing",
    "shell/desktop/offline",
    "shell/desktop/sync-failed",
    "shell/desktop/storage-disabled",
    "shell/wide/signed-out",
    "shell/wide/signed-in-handle",
    "shell/ultra-wide/signed-out",
    "shell/ultra-wide/signed-in-handle",
    "states/gallery/desktop/empty-data",
    "states/gallery/desktop/long-content",
    "states/gallery/desktop/maximum-count",
  ];
  private readonly root: string;
  private readonly labels: readonly string[];
  constructor(root: string, labels: readonly string[] = RecordedRequirements.LABELS) {
    this.root = root;
    this.labels = labels;
  }

  violations(): readonly string[] {
    const requirements = this.labels.map((label) => new RecordedRequirement(label));
    return requirements.flatMap((requirement) => requirement.violations(this.root));
  }
}
