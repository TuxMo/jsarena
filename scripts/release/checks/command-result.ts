import { CheckResult } from "../results/result.ts";
import type { ScriptRunner } from "../script-runner.ts";
import type { ReleaseCheck } from "./release-check.ts";

export class CommandResultCheck implements ReleaseCheck {
  private readonly script: string;
  private readonly scripts: ScriptRunner;

  constructor(script: string, scripts: ScriptRunner) {
    this.script = script;
    this.scripts = scripts;
  }

  result(): CheckResult {
    const name = `command:${this.script}`;
    return this.scripts.run(this.script)
      ? CheckResult.passed(name, "pnpm run succeeded")
      : CheckResult.failed(name, `pnpm run ${this.script} failed`);
  }
}
