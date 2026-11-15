import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { BudgetFile } from "./budget/file.ts";
import { SizeReport } from "./markdown/report.ts";
import { RequestedBuilds } from "./requested-builds.ts";
export class SizeTool {
  private static readonly REPORT_FILE = "size-report.md";
  private readonly root: string;
  private readonly builds: RequestedBuilds;
  constructor(root: string, dist: string, base: string | undefined) {
    this.root = root;
    this.builds = new RequestedBuilds(dist, base);
  }
  run(): boolean {
    const build = this.builds.dist(this.root);
    const base = this.builds.base(this.root);
    const check = new BudgetFile(this.root).check(build.landingGzip());
    writeFileSync(join(this.root, SizeTool.REPORT_FILE), new SizeReport(build, check).text(base));
    return check.isWithin();
  }
}
