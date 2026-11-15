import { Violations } from "../../report/violations.ts";
import { ClassMembers } from "../../syntax/classes/class-members.ts";
import { ClassName } from "../../syntax/classes/class-name.ts";
import { NodeKinds } from "../../syntax/kinds/node-kinds.ts";
import { NodePart } from "../../syntax/node-part.ts";
import type { ParsedFile } from "../../syntax/parsed-file.ts";
import type { SyntaxNode } from "../../syntax/syntax-node.ts";
import type { Rule } from "../rule.ts";
import { ErrorBoundaryHook } from "./error-boundary-hook.ts";
import { NamedConstructor } from "./named-constructor.ts";
export class StaticHelper implements Rule {
  private static readonly PRIVATE_NAME = new NodeKinds(["PrivateIdentifier"]);
  private static readonly PRIVATE = "private";
  readonly id = "static-helper";
  private readonly message =
    "a static member must be a named constructor returning the class or a private readonly constant";
  check(file: ParsedFile): Violations {
    const finding = { rule: this.id, message: this.message };
    const classes = file.classes();
    const helpers = classes.flatMap((node) => this.helpersIn(file, node));
    return new Violations(helpers.map((member) => file.violation(member, finding)));
  }
  private helpersIn(file: ParsedFile, declaration: SyntaxNode): SyntaxNode[] {
    const named = new NamedConstructor(new ClassName(file, declaration).value());
    const statics = new ClassMembers(declaration).statics();
    const boundary = new ErrorBoundaryHook(declaration);
    return statics.filter((member) => !boundary.allows(member) && !this.allows(member, named));
  }
  private allows(member: SyntaxNode, named: NamedConstructor): boolean {
    const values = member.members(NodePart.VALUE);
    return NodeKinds.FIELD.contains(member)
      ? this.allowsField(member, named)
      : values.some((value) => named.returnsOnly(value));
  }
  private allowsField(field: SyntaxNode, named: NamedConstructor): boolean {
    const values = field.members(NodePart.VALUE);
    const isConstant =
      this.isPrivateConstant(field) && !values.some((value) => NodeKinds.FUNCTION.contains(value));
    return isConstant || values.some((value) => named.creates(value));
  }
  private isPrivateConstant(member: SyntaxNode): boolean {
    return this.isPrivate(member) && member.flag(NodePart.READONLY);
  }
  private isPrivate(member: SyntaxNode): boolean {
    const keys = member.members(NodePart.KEY);
    const hidden = keys.some((key) => StaticHelper.PRIVATE_NAME.contains(key));
    return hidden || member.textOf(NodePart.ACCESSIBILITY) === StaticHelper.PRIVATE;
  }
}
