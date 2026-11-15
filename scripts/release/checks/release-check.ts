import type { RepositoryTexts } from "../facts/texts.ts";
import type { TrackedFiles } from "../facts/tracked-files.ts";
import type { CheckResult } from "../results/result.ts";

export interface ReleaseCheck {
  result(tracked: TrackedFiles, texts: RepositoryTexts): CheckResult;
}
