import { ReleaseChecks } from "./checks.ts";
import type { GitRepository } from "./facts/git-repository.ts";
import { ReleaseReport } from "./results/report.ts";
import type { ScriptRunner } from "./script-runner.ts";

export class ReleaseTool {
  private readonly repository: GitRepository;
  private readonly scripts: ScriptRunner;

  constructor(repository: GitRepository, scripts: ScriptRunner) {
    this.repository = repository;
    this.scripts = scripts;
  }

  report(): ReleaseReport {
    const checks = ReleaseChecks.standard(this.scripts);
    return new ReleaseReport(checks.results(this.repository.tracked(), this.repository.texts()));
  }
}
