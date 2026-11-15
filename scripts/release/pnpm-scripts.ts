import { execFileSync } from "node:child_process";
import type { ScriptRunner } from "./script-runner.ts";
export class PnpmScripts implements ScriptRunner {
  private readonly directory: string;
  constructor(directory: string) {
    this.directory = directory;
  }
  run(script: string): boolean {
    try {
      execFileSync("pnpm", ["run", script], {
        cwd: this.directory,
        stdio: ["ignore", "ignore", "inherit"],
      });
      return true;
    } catch {
      return false;
    }
  }
}
