import type { CoverageRow } from "../model/coverage-row.ts";
import { Metrics } from "../model/metrics.ts";
import { HtmlEscape } from "./escape.ts";
import { HtmlTable } from "./table.ts";
export class HtmlBreakdown {
  private readonly title: string;
  private readonly rows: readonly CoverageRow[];
  constructor(title: string, rows: readonly CoverageRow[]) {
    this.title = title;
    this.rows = rows;
  }
  text(): string {
    const table = { head: this.head(), rows: this.rows.map((row) => this.row(row)) };
    return new HtmlTable(`By ${this.title.toLowerCase()}`, table).text();
  }
  private head(): string {
    const cells = Metrics.standard().each((metric) => `<th>${metric.label}</th>`);
    return `<tr><th>${this.title}</th>${cells.join("")}</tr>`;
  }
  private row(row: CoverageRow): string {
    const percents = Metrics.standard().each(
      (metric) => `<td>${metric.percentIn(row.measures)}</td>`,
    );
    const name = new HtmlEscape(row.name).text();
    return `<tr><th scope="row"><code>${name}</code></th>${percents.join("")}</tr>`;
  }
}
