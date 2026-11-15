import type { CoverageRow } from "../model/coverage-row.ts";
import { Metrics } from "../model/metrics.ts";
export class Breakdown {
  private readonly title: string;
  private readonly rows: readonly CoverageRow[];
  constructor(title: string, rows: readonly CoverageRow[]) {
    this.title = title;
    this.rows = rows;
  }
  text(): string {
    const lines = this.rows.map((row) => this.line(row));
    return [...this.header(), ...lines].join("\n");
  }
  private header(): string[] {
    const labels = Metrics.standard().each((metric) => metric.label);
    const dividers = labels.map(() => " ---: |");
    return [`| ${this.title} | ${labels.join(" | ")} |`, `| --- |${dividers.join("")}`];
  }
  private line(row: CoverageRow): string {
    const percents = Metrics.standard().each((metric) => metric.percentIn(row.measures));
    return `| \`${row.name}\` | ${percents.join(" | ")} |`;
  }
}
