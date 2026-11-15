import type { Allowlist } from "../../allowlist/allowlist.ts";
import { Violations } from "../../report/violations.ts";
import type { Declared } from "../../syntax/module/module-values.ts";
import type { ParsedFile } from "../../syntax/parsed-file.ts";
import type { Rule } from "../rule.ts";
export class RawConstant implements Rule {
  readonly id = "raw-constant";
  private static readonly DEFAULT_EXPORT = "default";
  private readonly allowlist: Allowlist;
  constructor(allowlist: Allowlist) {
    this.allowlist = allowlist;
  }
  check(file: ParsedFile): Violations {
    const members = file.moduleMembers();
    const constants = members.flatMap((member) => member.constants());
    const owned = constants.filter((declared) => !this.isPermitted(file.path(), declared));
    return new Violations(
      owned.map((declared) => file.violation(declared.node, this.finding(declared))),
    );
  }
  private isPermitted(path: string, declared: Declared): boolean {
    return this.allowlist.permitsTable(path, declared) || this.isEntryInstance(path, declared);
  }
  private isEntryInstance(path: string, declared: Declared): boolean {
    return declared.name === RawConstant.DEFAULT_EXPORT && this.allowlist.permitsEntry(path);
  }
  private finding(declared: Declared): { rule: string; message: string } {
    const message = `module constant "${declared.name}" must be owned by a class`;
    return { rule: this.id, message };
  }
}
