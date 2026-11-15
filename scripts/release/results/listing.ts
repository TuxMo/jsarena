import { CheckResult } from "./result.ts";
export type ListingLabels = { readonly ok: string; readonly problem: string };
export class Listing {
  private readonly name: string;
  private readonly labels: ListingLabels;
  constructor(name: string, labels: ListingLabels) {
    this.name = name;
    this.labels = labels;
  }
  result(missing: readonly string[]): CheckResult {
    if (missing.length === 0) {
      return CheckResult.passed(this.name, this.labels.ok);
    }
    return CheckResult.failed(this.name, `${this.labels.problem}: ${missing.join(", ")}`);
  }
}
