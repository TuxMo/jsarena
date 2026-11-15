import { BoundaryRule } from "./rule.ts";
import { BrowserGlobals } from "./rules/browser-globals.ts";
import { BuiltQueries } from "./rules/built-queries.ts";
import { ConsoleUse } from "./rules/console-use.ts";
import { ForbiddenCoreImports } from "./rules/forbidden-core-imports.ts";
import { ForbiddenEngineImports } from "./rules/forbidden-engine-imports.ts";
import { RuleScope } from "./scope.ts";
import type { SourceFile } from "./source-file.ts";
import type { Violation } from "./violation.ts";
export class BoundaryRules {
  private static readonly ENGINE_FOLDER = "src/core/engine/";
  private static readonly CORE_FOLDER = "src/core/";
  private static readonly SOURCE_FOLDER = "src/";
  private readonly rules: readonly BoundaryRule[];
  constructor(rules: readonly BoundaryRule[]) {
    this.rules = rules;
  }
  static standard(): BoundaryRules {
    return new BoundaryRules([
      new BoundaryRule(
        new RuleScope("engine-import", BoundaryRules.ENGINE_FOLDER),
        new ForbiddenEngineImports(),
      ),
      new BoundaryRule(
        new RuleScope("engine-global", BoundaryRules.ENGINE_FOLDER),
        new BrowserGlobals(),
      ),
      new BoundaryRule(
        new RuleScope("core-import", BoundaryRules.CORE_FOLDER),
        new ForbiddenCoreImports(),
      ),
      new BoundaryRule(new RuleScope("console", BoundaryRules.SOURCE_FOLDER), new ConsoleUse()),
      new BoundaryRule(new RuleScope("query", BoundaryRules.SOURCE_FOLDER), new BuiltQueries()),
    ]);
  }
  violationsIn(file: SourceFile): Violation[] {
    return this.rules.flatMap((rule) => rule.violationsIn(file));
  }
}
