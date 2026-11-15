import { Measure } from "./measure.ts";
import { Measures } from "./measures.ts";
import { Metric } from "./metric.ts";
export type RawMeasures = Readonly<
  Record<string, { readonly covered: number; readonly total: number }>
>;
export class Metrics {
  private static readonly STATEMENTS = new Metric("statements", "Statements");
  private static readonly BRANCHES = new Metric("branches", "Branches");
  private static readonly FUNCTIONS = new Metric("functions", "Functions");
  private static readonly LINES = new Metric("lines", "Lines");
  private readonly items: readonly Metric[];
  constructor(items: readonly Metric[]) {
    this.items = items;
  }
  static standard(): Metrics {
    return new Metrics([Metrics.STATEMENTS, Metrics.BRANCHES, Metrics.FUNCTIONS, Metrics.LINES]);
  }
  each<Result>(render: (metric: Metric) => Result): Result[] {
    return this.items.map(render);
  }
  read(raw: RawMeasures): Measures {
    const entries = this.items.map((metric): [Metric, Measure] => [
      metric,
      this.measureOf(metric, raw),
    ]);
    return new Measures(new Map(entries));
  }
  private measureOf(metric: Metric, raw: RawMeasures): Measure {
    const { covered, total } = raw[metric.name] as { covered: number; total: number };
    return new Measure(covered, total);
  }
}
