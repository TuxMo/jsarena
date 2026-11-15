import type { Allowlist } from "../../allowlist/allowlist.ts";
import type { Violation } from "../../report/violation.ts";
import { Violations } from "../../report/violations.ts";
import type { ModuleMember } from "../../syntax/module/module-member.ts";
import type { Declared } from "../../syntax/module/module-values.ts";
import type { ParsedFile } from "../../syntax/parsed-file.ts";
import type { Rule } from "../rule.ts";

export class FreeFunction implements Rule {
  readonly id = "free-function";
  private readonly allowlist: Allowlist;

  constructor(allowlist: Allowlist) {
    this.allowlist = allowlist;
  }

  check(file: ParsedFile): Violations {
    const members = file.moduleMembers();
    return new Violations(members.flatMap((member) => this.offending(file, member)));
  }

  private offending(file: ParsedFile, member: ModuleMember): Violation[] {
    const functions = member.functions();
    const offending = functions.filter((declared) => !this.isAllowed(file, member, declared));
    return offending.map((declared) => file.violation(declared.node, this.finding(declared)));
  }

  private isAllowed(file: ParsedFile, member: ModuleMember, declared: Declared): boolean {
    return member.isExported() && this.allowlist.permits(file.path(), declared);
  }

  private finding(declared: Declared): { rule: string; message: string } {
    const message = `free function "${declared.name}"; use a class, or an allowlisted component or hook`;
    return { rule: this.id, message };
  }
}
