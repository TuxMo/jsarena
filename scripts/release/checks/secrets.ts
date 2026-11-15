import type { RepositoryTexts } from "../facts/texts.ts";
import type { TrackedFiles } from "../facts/tracked-files.ts";
import { CheckResult } from "../results/result.ts";
import type { ReleaseCheck } from "./release-check.ts";
export class SecretsCheck implements ReleaseCheck {
  private static readonly NAME = "secrets";
  private static readonly SECRET =
    /-----BEGIN [A-Z ]*PRIVATE KEY-----|ghp_[A-Za-z0-9]{36}|github_pat_[A-Za-z0-9_]{20,}|AKIA[0-9A-Z]{16}|GOCSPX-[A-Za-z0-9_-]{20,}|xox[baprs]-[A-Za-z0-9-]{10,}/;
  private static readonly ENVIRONMENT_FILE = /(^|\/)\.env(\.[^/]+)?$/;
  private static readonly ENVIRONMENT_EXAMPLE = /(^|\/)\.env\.example$/;
  result(tracked: TrackedFiles, texts: RepositoryTexts): CheckResult {
    const offending = [
      ...this.environmentFiles(tracked),
      ...texts.pathsMatching(SecretsCheck.SECRET),
    ];
    return offending.length === 0
      ? CheckResult.passed(SecretsCheck.NAME, "No tracked secrets found")
      : CheckResult.failed(SecretsCheck.NAME, offending.join(", "));
  }
  private environmentFiles(tracked: TrackedFiles): string[] {
    const files = tracked.matching(SecretsCheck.ENVIRONMENT_FILE);
    return files.filter((file) => !SecretsCheck.ENVIRONMENT_EXAMPLE.test(file));
  }
}
