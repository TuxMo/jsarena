import type { TrackedFiles } from "../facts/tracked-files.ts";
import { Listing } from "../results/listing.ts";
import type { CheckResult } from "../results/result.ts";
import type { ReleaseCheck } from "./release-check.ts";
export class RequiredFilesCheck implements ReleaseCheck {
  private static readonly LISTING = new Listing("required-files", {
    ok: "All present",
    problem: "Missing",
  });
  private static readonly FILES: readonly string[] = [
    "README.md",
    "LICENSE",
    "NOTICE",
    "THIRD_PARTY_NOTICES.md",
    "AGENTS.md",
    "package.json",
    "pnpm-lock.yaml",
    "index.html",
    "src/main.tsx",
    "src/app/app.tsx",
    "docs/architecture.md",
    "docs/player-api.md",
    "docs/challenge-authoring.md",
    "docs/provenance.md",
    "docs/deployment.md",
    "docs/decisions.md",
    "docs/kiro-development-log.md",
  ];
  result(tracked: TrackedFiles): CheckResult {
    return RequiredFilesCheck.LISTING.result(tracked.missing(RequiredFilesCheck.FILES));
  }
}
