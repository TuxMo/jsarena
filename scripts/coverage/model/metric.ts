import type { Measure } from "./measure.ts";
import type { Measures } from "./measures.ts";
export class Metric {
  readonly name: string;
  readonly label: string;
  constructor(name: string, label: string) {
    this.name = name;
    this.label = label;
  }
  measureIn(measures: Measures): Measure {
    return measures.of(this);
  }
  percentIn(measures: Measures): string {
    const measure = this.measureIn(measures);
    return `${measure.percent()}%`;
  }
}
