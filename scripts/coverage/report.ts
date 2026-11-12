import { writeCoverageReports } from "./files.ts";

const SHORT_COMMIT_LENGTH = 7;
const NO_COMMIT = "local";

const label = (process.env.GITHUB_SHA ?? "").slice(0, SHORT_COMMIT_LENGTH) || NO_COMMIT;

try {
  writeCoverageReports(process.cwd(), label);
} catch (error) {
  process.stderr.write(`${(error as Error).message}\n`);
  process.exitCode = 1;
}
