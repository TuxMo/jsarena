import { Violations } from "../../report/violations.ts";
import type { ParsedFile } from "../../syntax/parsed-file.ts";
import type { Rule } from "../rule.ts";
import type { Bound } from "./bound.ts";
import type { Counted } from "./counted.ts";
import type { Measure } from "./measure.ts";
export class Limit implements Rule {
  private readonly measure: Measure;
  private readonly bound: Bound;
  constructor(measure: Measure, bound: Bound) {
    this.measure = measure;
    this.bound = bound;
  }
  check(file: ParsedFile): Violations {
    const counts = this.measure.counts(file);
    const excess = counts.filter((counted) => !counted.within(this.bound));
    return new Violations(excess.map((counted) => this.violation(file, counted)));
  }
  private violation(file: ParsedFile, counted: Counted) {
    return file.violation(counted.node, this.bound.finding(counted.amount, this.measure.unit));
  }
}
