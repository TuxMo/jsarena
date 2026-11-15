import type { FileTest } from "./rules/file-test.ts";
import type { RuleScope } from "./scope.ts";
import type { SourceFile } from "./source-file.ts";
import type { Violation } from "./violation.ts";
export class BoundaryRule {
  private readonly scope: RuleScope;
  private readonly test: FileTest;
  constructor(scope: RuleScope, test: FileTest) {
    this.scope = scope;
    this.test = test;
  }
  violationsIn(file: SourceFile): Violation[] {
    const broken = this.scope.covers(file) && this.test.isBrokenBy(file);
    return broken ? [file.violation(this.scope.id)] : [];
  }
}
