import type { Allowlist } from "./allowlist/allowlist.ts";
import { Violations } from "./report/violations.ts";
import { FolderLimit } from "./rules/folder/folder-limit.ts";
import type { Folders } from "./rules/folder/folders.ts";
import { Rules } from "./rules/rules.ts";
import type { SourceFile } from "./syntax/source-file.ts";

export class Checker {
  private readonly rules: Rules;
  constructor(rules: Rules) {
    this.rules = rules;
  }
  static standard(allowlist: Allowlist): Checker {
    return new Checker(Rules.standard(allowlist));
  }
  check(sources: readonly SourceFile[], folders: Folders): Violations {
    const rules = this.rules.with(new FolderLimit(folders));
    return Violations.merge(sources.map((source) => rules.check(source.parse())));
  }
}
