import { Violations } from "../report/violations.ts";
import { NodeKinds } from "../syntax/kinds/node-kinds.ts";
import { NodePart } from "../syntax/node-part.ts";
import type { ParsedFile } from "../syntax/parsed-file.ts";
import type { Rule } from "./rule.ts";

export class ElseKeyword implements Rule {
  private static readonly IF = new NodeKinds(["IfStatement"]);
  readonly id = "else";
  private readonly message = "else is not allowed; use a guard clause or move the decision";

  check(file: ParsedFile): Violations {
    const conditions = file.nodes(ElseKeyword.IF);
    const branches = conditions.flatMap((branch) => branch.members(NodePart.ALTERNATE));
    const finding = { rule: this.id, message: this.message };
    return new Violations(branches.map((branch) => file.violation(branch, finding)));
  }
}
