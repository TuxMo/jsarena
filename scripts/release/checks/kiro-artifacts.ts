import type { TrackedFiles } from "../facts/tracked-files.ts";
import { CheckResult } from "../results/result.ts";
import type { ReleaseCheck } from "./release-check.ts";
export class KiroArtifactsCheck implements ReleaseCheck {
  private static readonly NAME = "kiro-artifacts";
  private static readonly SPECS = ".kiro/specs/";
  private static readonly STEERING = ".kiro/steering/";
  result(tracked: TrackedFiles): CheckResult {
    const ignored = tracked.ignoredKiro();
    if (ignored.length > 0) {
      return CheckResult.failed(KiroArtifactsCheck.NAME, `Ignored by Git: ${ignored.join(", ")}`);
    }
    return this.tracking(tracked);
  }
  private tracking(tracked: TrackedFiles): CheckResult {
    const hasSpecs = tracked.hasUnder(KiroArtifactsCheck.SPECS);
    const hasSteering = tracked.hasUnder(KiroArtifactsCheck.STEERING);
    return hasSpecs && hasSteering
      ? CheckResult.passed(KiroArtifactsCheck.NAME, "Specs and steering are tracked")
      : CheckResult.failed(KiroArtifactsCheck.NAME, "Track .kiro/specs and .kiro/steering in Git");
  }
}
