import { Violations } from "../../report/violations.ts";
import { ClassHeritage } from "../../syntax/classes/class-heritage.ts";
import { ClassMembers } from "../../syntax/classes/class-members.ts";
import { ClassName } from "../../syntax/classes/class-name.ts";
import { NodeKinds } from "../../syntax/kinds/node-kinds.ts";
import { NodePart } from "../../syntax/node-part.ts";
import type { ParsedFile } from "../../syntax/parsed-file.ts";
import type { SyntaxNode } from "../../syntax/syntax-node.ts";
import type { Rule } from "../rule.ts";
import { NamedConstructor } from "./named-constructor.ts";
export class StaticOnlyClass implements Rule {
  readonly id = "static-only-class";
  private readonly message =
    "no instance behaviour; this is a function bag, a constants file, or a data holder, model an object";
  check(file: ParsedFile): Violations {
    const finding = { rule: this.id, message: this.message };
    const classes = file.classes();
    const bags = classes.filter((node) => this.lacksBehaviour(file, node));
    return new Violations(bags.map((node) => file.violation(node, finding)));
  }
  private lacksBehaviour(file: ParsedFile, node: SyntaxNode): boolean {
    const inherits = new ClassHeritage(file, node).specializes() || this.namesItself(file, node);
    return !new ClassMembers(node).hasBehaviour() && !inherits;
  }
  private namesItself(file: ParsedFile, node: SyntaxNode): boolean {
    const named = new NamedConstructor(new ClassName(file, node).value());
    const statics = new ClassMembers(node).statics();
    const extendsParent = node.members(NodePart.SUPER_CLASS).length > 0;
    return extendsParent && statics.every((member) => this.isNamedInstance(member, named));
  }
  private isNamedInstance(member: SyntaxNode, named: NamedConstructor): boolean {
    const values = member.members(NodePart.VALUE);
    return NodeKinds.FIELD.contains(member) && values.some((value) => named.creates(value));
  }
}
