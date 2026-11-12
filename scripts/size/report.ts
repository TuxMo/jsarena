import { writeSizeReport } from "./files.ts";

const [dist = "dist", base] = process.argv.slice(2);

try {
  if (!writeSizeReport(process.cwd(), dist, base)) {
    process.stderr.write("The landing page is over its size budget. See size-report.md.\n");
    process.exitCode = 1;
  }
} catch (error) {
  process.stderr.write(`${(error as Error).message}\n`);
  process.exitCode = 1;
}
