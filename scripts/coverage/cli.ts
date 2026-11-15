import { CommitLabel } from "./commit-label.ts";
import { CoverageTool } from "./tool.ts";

export class CoverageCli {
  private readonly directory: string;
  private readonly commit: string | undefined;

  constructor(directory: string, commit: string | undefined) {
    this.directory = directory;
    this.commit = commit;
  }

  run(): number {
    try {
      new CoverageTool(this.directory, new CommitLabel(this.commit).text()).write();
      return 0;
    } catch (error) {
      process.stderr.write(`${(error as Error).message}\n`);
      return 1;
    }
  }
}
