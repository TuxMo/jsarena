import { Violations } from "../../report/violations.ts";
import { ClassHeritage } from "../../syntax/classes/class-heritage.ts";
import { ClassMembers } from "../../syntax/classes/class-members.ts";
import { ClassState } from "../../syntax/classes/class-state.ts";
import type { ParsedFile } from "../../syntax/parsed-file.ts";
import type { SyntaxNode } from "../../syntax/syntax-node.ts";
import type { Rule } from "../rule.ts";
export class StatelessClass implements Rule {
  readonly id = "stateless-class";
  private readonly message =
    "no instance state; this is a renamed function or a constants bag, model an object that holds what it works on";
  check(file: ParsedFile): Violations {
    const finding = { rule: this.id, message: this.message };
    const classes = file.classes();
    const bags = classes.filter((node) => this.isStateless(file, node));
    return new Violations(bags.map((node) => file.violation(node, finding)));
  }
  private isStateless(file: ParsedFile, node: SyntaxNode): boolean {
    const heritage = new ClassHeritage(file, node);
    const behaves = new ClassMembers(node).hasBehaviour() || heritage.specializes();
    return behaves && !new ClassState(node).exists() && !heritage.isExempt();
  }
}
