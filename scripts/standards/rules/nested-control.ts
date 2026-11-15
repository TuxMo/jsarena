import { Violations } from "../report/violations.ts";
import { NodeKinds } from "../syntax/kinds/node-kinds.ts";
import type { ParsedFile } from "../syntax/parsed-file.ts";
import type { SyntaxNode } from "../syntax/syntax-node.ts";
import type { Rule } from "./rule.ts";

export class NestedControl implements Rule {
  readonly id = "nesting";
  private readonly message = "control structure nested inside another; extract it";

  check(file: ParsedFile): Violations {
    const finding = { rule: this.id, message: this.message };
    const functions = file.functions();
    const nested = functions.flatMap((declared) => this.nestedIn(declared));
    return new Violations(nested.map((control) => file.violation(control, finding)));
  }

  private nestedIn(declared: SyntaxNode): SyntaxNode[] {
    const own = declared.ownDescendants();
    const controls = own.filter((node) => NodeKinds.CONTROL.contains(node));
    const spans = controls.map((control) => control.span());
    return controls.filter((inner) => spans.some((outer) => outer.contains(inner.span())));
  }
}
