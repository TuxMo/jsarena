import { Violations } from "../../report/violations.ts";
import { NodeKinds } from "../../syntax/kinds/node-kinds.ts";
import type { ParsedFile } from "../../syntax/parsed-file.ts";
import type { Rule } from "../rule.ts";

export class NestedTernary implements Rule {
  readonly id = "nested-ternary";
  private readonly message =
    "a conditional expression inside another; use a guard clause or extract";
  check(file: ParsedFile): Violations {
    const finding = { rule: this.id, message: this.message };
    const all = file.nodes(NodeKinds.CONDITIONAL);
    const spans = all.map((node) => node.span());
    const inner = all.filter((node) => spans.some((outer) => outer.encloses(node.span())));
    return new Violations(inner.map((node) => file.violation(node, finding)));
  }
}
