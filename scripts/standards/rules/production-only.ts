import { Violations } from "../report/violations.ts";
import type { ParsedFile } from "../syntax/parsed-file.ts";
import type { Rule } from "./rule.ts";

export class ProductionOnly implements Rule {
  private readonly rule: Rule;
  constructor(rule: Rule) {
    this.rule = rule;
  }
  check(file: ParsedFile): Violations {
    return file.isSpec() ? new Violations([]) : this.rule.check(file);
  }
}
