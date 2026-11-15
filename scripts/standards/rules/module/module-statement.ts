import type { Allowlist } from "../../allowlist/allowlist.ts";
import { Violations } from "../../report/violations.ts";
import type { ParsedFile } from "../../syntax/parsed-file.ts";
import type { Rule } from "../rule.ts";

export class ModuleStatement implements Rule {
  private static readonly ID = "module-statement";
  private static readonly MESSAGE =
    "module-level code; move the statement into a class or an entry point";
  private readonly allowlist: Allowlist;
  constructor(allowlist: Allowlist) {
    this.allowlist = allowlist;
  }
  check(file: ParsedFile): Violations {
    const finding = { rule: ModuleStatement.ID, message: ModuleStatement.MESSAGE };
    const members = this.allowlist.permitsEntry(file.path()) ? [] : file.moduleMembers();
    const running = members.filter((member) => member.executes());
    return new Violations(running.map((member) => file.violation(member.anchor(), finding)));
  }
}
