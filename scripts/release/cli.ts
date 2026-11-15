import { GitRepository } from "./facts/git-repository.ts";
import { PnpmScripts } from "./pnpm-scripts.ts";
import { ReleaseTool } from "./tool.ts";

export class ReleaseCli {
  private readonly directory: string;

  constructor(directory: string) {
    this.directory = directory;
  }

  run(): number {
    const tool = new ReleaseTool(
      new GitRepository(this.directory),
      new PnpmScripts(this.directory),
    );
    const report = tool.report();
    process.stdout.write(report.text());
    return report.exitCode();
  }
}
