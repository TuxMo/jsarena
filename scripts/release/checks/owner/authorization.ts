import type { RepositoryTexts } from "../../facts/texts.ts";
import type { TrackedFiles } from "../../facts/tracked-files.ts";
import { Listing } from "../../results/listing.ts";
import type { CheckResult } from "../../results/result.ts";
import type { ReleaseCheck } from "../release-check.ts";

export class OwnerAuthorizationCheck implements ReleaseCheck {
  private static readonly RECORD = "docs/release.md";
  private static readonly FIELD = "Owner authorization";
  private static readonly LISTING = new Listing("owner-authorization", {
    ok: "Owner authorization recorded",
    problem: `${OwnerAuthorizationCheck.RECORD} needs`,
  });

  result(_tracked: TrackedFiles, texts: RepositoryTexts): CheckResult {
    const record = texts.textOf(OwnerAuthorizationCheck.RECORD);
    const recorded = new RegExp(`^${OwnerAuthorizationCheck.FIELD}: \\S+`, "m").test(record);
    return OwnerAuthorizationCheck.LISTING.result(recorded ? [] : [OwnerAuthorizationCheck.FIELD]);
  }
}
