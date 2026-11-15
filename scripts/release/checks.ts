import { CommandResultCheck } from "./checks/command-result.ts";
import { CommandsCheck } from "./checks/commands.ts";
import { KiroArtifactsCheck } from "./checks/kiro-artifacts.ts";
import { OwnerAuthorizationCheck } from "./checks/owner/authorization.ts";
import { ProductionDatabaseCheck } from "./checks/owner/production-database.ts";
import { PlaceholdersCheck } from "./checks/placeholders.ts";
import type { ReleaseCheck } from "./checks/release-check.ts";
import { ReleaseRecordCheck } from "./checks/release-record.ts";
import { RequiredFilesCheck } from "./checks/required-files.ts";
import { RoutesCheck } from "./checks/routes.ts";
import { SecretsCheck } from "./checks/secrets.ts";
import type { RepositoryTexts } from "./facts/texts.ts";
import type { TrackedFiles } from "./facts/tracked-files.ts";
import type { CheckResult } from "./results/result.ts";
import type { ScriptRunner } from "./script-runner.ts";
export class ReleaseChecks {
  private readonly checks: readonly ReleaseCheck[];
  constructor(checks: readonly ReleaseCheck[]) {
    this.checks = checks;
  }
  static standard(scripts: ScriptRunner): ReleaseChecks {
    return new ReleaseChecks([
      new KiroArtifactsCheck(),
      new RequiredFilesCheck(),
      new RoutesCheck(),
      new CommandsCheck(),
      new PlaceholdersCheck(),
      new SecretsCheck(),
      new OwnerAuthorizationCheck(),
      new ProductionDatabaseCheck(),
      new ReleaseRecordCheck(),
      new CommandResultCheck("typecheck", scripts),
      new CommandResultCheck("lint", scripts),
    ]);
  }
  results(tracked: TrackedFiles, texts: RepositoryTexts): CheckResult[] {
    return this.checks.map((check) => check.result(tracked, texts));
  }
}
