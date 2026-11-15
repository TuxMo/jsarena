import type { Measure } from "./measure.ts";
import type { Metric } from "./metric.ts";
export class Measures {
  private readonly byMetric: ReadonlyMap<Metric, Measure>;
  constructor(byMetric: ReadonlyMap<Metric, Measure>) {
    this.byMetric = byMetric;
  }
  of(metric: Metric): Measure {
    return this.byMetric.get(metric) as Measure;
  }
  isFull(): boolean {
    const all = [...this.byMetric.values()];
    return all.every((measure) => measure.isFull());
  }
  plus(other: Measures): Measures {
    const sums = [...this.byMetric].map(([metric, measure]): [Metric, Measure] => [
      metric,
      measure.plus(other.of(metric)),
    ]);
    return new Measures(new Map(sums));
  }
}
