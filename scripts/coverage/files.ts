import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { coverageHtml } from "./html.ts";
import { coverageMarkdown } from "./markdown.ts";
import { readCoverage } from "./summary.ts";

const SUMMARY_FILE = "coverage/coverage-summary.json";
const MARKDOWN_FILE = "coverage/summary.md";
const HTML_FILE = "coverage/report.html";

export function writeCoverageReports(directory: string, label: string): void {
  const coverage = readCoverage(readSummary(directory), directory);
  writeFileSync(join(directory, MARKDOWN_FILE), coverageMarkdown(coverage));
  writeFileSync(join(directory, HTML_FILE), coverageHtml(coverage, label));
}

function readSummary(directory: string): unknown {
  const file = join(directory, SUMMARY_FILE);
  if (!existsSync(file)) {
    throw new Error(`Run pnpm coverage first: ${SUMMARY_FILE} is missing`);
  }
  return JSON.parse(readFileSync(file, "utf8"));
}
