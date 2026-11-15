import type { RepositoryTexts } from "../facts/texts.ts";
import type { TrackedFiles } from "../facts/tracked-files.ts";
import { Listing } from "../results/listing.ts";
import type { CheckResult } from "../results/result.ts";
import type { ReleaseCheck } from "./release-check.ts";
export class PlaceholdersCheck implements ReleaseCheck {
  private static readonly LISTING = new Listing("placeholders", {
    ok: "No placeholder URLs",
    problem: "Placeholder URLs in",
  });
  private static readonly PLACEHOLDER = /REPLACE_ME|TODO-URL|example\.com\/your|youtu\.be\/xxxxx/;
  private static readonly PATTERN_SOURCES = /^(scripts|specs)\//;
  result(_tracked: TrackedFiles, texts: RepositoryTexts): CheckResult {
    const matching = texts.pathsMatching(PlaceholdersCheck.PLACEHOLDER);
    const offending = matching.filter((file) => !PlaceholdersCheck.PATTERN_SOURCES.test(file));
    return PlaceholdersCheck.LISTING.result(offending);
  }
}
