import { SizeTool } from "./tool.ts";

export class SizeCli {
  private static readonly OVER_BUDGET =
    "The landing page is over its size budget. See size-report.md.\n";
  private static readonly DEFAULT_BUILD = "dist";
  private readonly directory: string;
  private readonly builds: readonly string[];

  constructor(directory: string, builds: readonly string[]) {
    this.directory = directory;
    this.builds = builds;
  }

  run(): number {
    try {
      return this.measured() ? 0 : this.refused(SizeCli.OVER_BUDGET);
    } catch (error) {
      return this.refused(`${(error as Error).message}\n`);
    }
  }

  private measured(): boolean {
    const [dist = SizeCli.DEFAULT_BUILD, base] = this.builds;
    return new SizeTool(this.directory, dist, base).run();
  }

  private refused(message: string): number {
    process.stderr.write(message);
    return 1;
  }
}
