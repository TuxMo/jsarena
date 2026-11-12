import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { checkBudget, readBudget } from "./budget.ts";
import { sizeMarkdown } from "./markdown.ts";
import { landingGzip, measureBuild } from "./measure.ts";

const REPORT_FILE = "size-report.md";

export function writeSizeReport(root: string, dist: string, base: string | undefined): boolean {
  const build = measureBuild(join(root, dist));
  const before = base === undefined ? undefined : measureBuild(join(root, base));
  const check = checkBudget(landingGzip(build), readBudget(root));
  writeFileSync(join(root, REPORT_FILE), sizeMarkdown(build, before, check));
  return check.within;
}
