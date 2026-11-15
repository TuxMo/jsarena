import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { HtmlReport } from "./html/report.ts";
import { MarkdownReport } from "./markdown/report.ts";
import { CoverageSummary } from "./model/coverage-summary.ts";
export class CoverageTool {
  private static readonly SUMMARY_FILE = "coverage/coverage-summary.json";
  private static readonly MARKDOWN_FILE = "coverage/summary.md";
  private static readonly HTML_FILE = "coverage/report.html";
  private readonly directory: string;
  private readonly label: string;
  constructor(directory: string, label: string) {
    this.directory = directory;
    this.label = label;
  }
  write(): void {
    const coverage = new CoverageSummary(this.summary(), this.directory).coverage();
    const markdown = new MarkdownReport(coverage).text();
    const html = new HtmlReport(coverage, this.label).text();
    writeFileSync(join(this.directory, CoverageTool.MARKDOWN_FILE), markdown);
    writeFileSync(join(this.directory, CoverageTool.HTML_FILE), html);
  }
  private summary(): unknown {
    const file = join(this.directory, CoverageTool.SUMMARY_FILE);
    if (!existsSync(file)) {
      throw new Error(`Run pnpm coverage first: ${CoverageTool.SUMMARY_FILE} is missing`);
    }
    return JSON.parse(readFileSync(file, "utf8"));
  }
}
