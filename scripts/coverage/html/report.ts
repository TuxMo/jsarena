import type { Coverage } from "../model/coverage.ts";
import type { Metric } from "../model/metric.ts";
import { Metrics } from "../model/metrics.ts";
import { HtmlBreakdown } from "./breakdown.ts";
import { HtmlEscape } from "./escape.ts";
import { HtmlPage } from "./page.ts";
import { HtmlTable } from "./table.ts";
export class HtmlReport {
  private static readonly TOTALS_HEAD =
    "<tr><th>Metric</th><th>Covered</th><th>Percent</th><th>Meter</th></tr>";
  private readonly coverage: Coverage;
  private readonly label: string;
  constructor(coverage: Coverage, label: string) {
    this.coverage = coverage;
    this.label = label;
  }
  text(): string {
    const body = [this.heading(), this.totals(), this.verdict(), this.tables()];
    return new HtmlPage(`JS Arena coverage · ${this.escapedLabel()}`, body).text();
  }
  private escapedLabel(): string {
    return new HtmlEscape(this.label).text();
  }
  private heading(): string {
    return `<h1>JS Arena coverage</h1>\n<p>Commit <code>${this.escapedLabel()}</code></p>`;
  }
  private totals(): string {
    const rows = Metrics.standard().each((metric) => this.totalsRow(metric));
    return new HtmlTable("The whole project", { head: HtmlReport.TOTALS_HEAD, rows }).text();
  }
  private totalsRow(metric: Metric): string {
    const measure = metric.measureIn(this.coverage.totals);
    const percent = measure.percent();
    const meter = `<meter min="0" max="100" value="${percent}">${percent}%</meter>`;
    const cells = `<td>${measure.covered} of ${measure.total}</td><td>${percent}%</td><td>${meter}</td>`;
    return `<tr><th scope="row">${metric.label}</th>${cells}</tr>`;
  }
  private verdict(): string {
    const short = this.coverage.shortFiles().length;
    const files = this.coverage.files.length;
    const text =
      short === 0
        ? "Every file is fully covered."
        : `${short} of ${files} files fall short of 100%.`;
    return `<p><strong>${text}</strong></p>`;
  }
  private tables(): string {
    const folders = new HtmlBreakdown("Folder", this.coverage.byFolder());
    return [folders.text(), new HtmlBreakdown("File", this.coverage.files).text()].join("\n");
  }
}
