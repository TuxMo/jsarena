import type { RepositoryTexts } from "../facts/texts.ts";
import type { TrackedFiles } from "../facts/tracked-files.ts";
import { Listing } from "../results/listing.ts";
import type { CheckResult } from "../results/result.ts";
import type { ReleaseCheck } from "./release-check.ts";
export class ReleaseRecordCheck implements ReleaseCheck {
  private static readonly RECORD = "docs/release.md";
  private static readonly FIELDS = ["Commit", "Engine version", "Deployment"];
  private static readonly LISTING = new Listing("release-record", {
    ok: "Release identifiers recorded",
    problem: `${ReleaseRecordCheck.RECORD} needs`,
  });
  result(_tracked: TrackedFiles, texts: RepositoryTexts): CheckResult {
    const record = texts.textOf(ReleaseRecordCheck.RECORD);
    const missing = ReleaseRecordCheck.FIELDS.filter((field) => !this.isRecorded(field, record));
    return ReleaseRecordCheck.LISTING.result(missing);
  }
  private isRecorded(field: string, record: string): boolean {
    return new RegExp(`^${field}: \\S+`, "m").test(record);
  }
}
