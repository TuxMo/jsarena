import type { Coverage } from "../model/coverage.ts";
import type { CoverageRow } from "../model/coverage-row.ts";
import type { Metric } from "../model/metric.ts";
import { Metrics } from "../model/metrics.ts";
import { Breakdown } from "./breakdown.ts";
export class MarkdownReport {
  private static readonly SUMMARY_HEADER = [
    "| Metric | Covered | Total | Percent |",
    "| --- | ---: | ---: | ---: |",
  ];
  private readonly coverage: Coverage;
  constructor(coverage: Coverage) {
    this.coverage = coverage;
  }
  text(): string {
    const folders = new Breakdown("Folder", this.coverage.byFolder()).text();
    const sections = ["## Coverage", this.summary(), this.verdict(), "### By folder", folders];
    return `${sections.join("\n\n")}\n`;
  }
  private summary(): string {
    const rows = Metrics.standard().each((metric) => this.summaryRow(metric));
    return [...MarkdownReport.SUMMARY_HEADER, ...rows].join("\n");
  }
  private summaryRow(metric: Metric): string {
    const { covered, total } = metric.measureIn(this.coverage.totals);
    return `| ${metric.label} | ${covered} | ${total} | ${metric.percentIn(this.coverage.totals)} |`;
  }
  private verdict(): string {
    const short = this.coverage.shortFiles();
    const count = this.coverage.files.length;
    return short.length === 0 ? this.allCovered(count) : this.fallingShort(short, count);
  }
  private allCovered(count: number): string {
    return count === 1 ? "The 1 file is fully covered." : `All ${count} files are fully covered.`;
  }
  private fallingShort(short: readonly CoverageRow[], count: number): string {
    const heading = `Below 100%: ${short.length} of ${count} files.`;
    return [heading, new Breakdown("File", short).text()].join("\n\n");
  }
}
