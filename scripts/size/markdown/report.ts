import type { BudgetCheck } from "../budget/check.ts";
import type { Build } from "../build.ts";
import { GzipChange } from "./gzip-change.ts";
import { Kibibytes } from "./kibibytes.ts";
import { SizeTable } from "./table.ts";
export class SizeReport {
  private readonly build: Build;
  private readonly check: BudgetCheck;
  constructor(build: Build, check: BudgetCheck) {
    this.build = build;
    this.check = check;
  }
  text(base: Build | undefined): string {
    const change = base === undefined ? [] : [this.landingChange(base)];
    const parts = ["## Bundle size", this.sentence(), ...change];
    return `${[...parts, new SizeTable(this.build, base).text()].join("\n\n")}\n`;
  }
  private sentence(): string {
    const { used, limit } = this.check;
    const over = `Over budget by ${new Kibibytes(used - limit).text()}.`;
    const verdict = this.check.isWithin() ? "Within budget." : over;
    return `The landing page is ${new Kibibytes(used).text()} gzipped, ${this.check.percent()}% of its ${new Kibibytes(limit).text()} budget. ${verdict}`;
  }
  private landingChange(base: Build): string {
    const difference = this.build.landingGzip() - base.landingGzip();
    const change = new GzipChange(difference).text();
    const phrase = change === undefined ? "no change" : `${change} gzipped`;
    return `Landing page change: ${phrase} compared with the base.`;
  }
}
