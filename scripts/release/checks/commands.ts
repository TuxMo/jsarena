import type { RepositoryTexts } from "../facts/texts.ts";
import type { TrackedFiles } from "../facts/tracked-files.ts";
import { Listing } from "../results/listing.ts";
import type { CheckResult } from "../results/result.ts";
import type { ReleaseCheck } from "./release-check.ts";
export class CommandsCheck implements ReleaseCheck {
  private static readonly LISTING = new Listing("commands", {
    ok: "Documented commands are defined",
    problem: "Missing scripts",
  });
  private static readonly SCRIPTS = [
    "build",
    "typecheck",
    "lint",
    "test",
    "coverage",
    "e2e",
    "quality",
  ];
  result(_tracked: TrackedFiles, texts: RepositoryTexts): CheckResult {
    const missing = CommandsCheck.SCRIPTS.filter(
      (script) => texts.scriptNamed(script) === undefined,
    );
    return CommandsCheck.LISTING.result(missing);
  }
}
