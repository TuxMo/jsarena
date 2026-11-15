import { InjectedDatabases } from "../../syntax/classes/injected-databases.ts";
import { NodeKinds } from "../../syntax/kinds/node-kinds.ts";
import { NodePart } from "../../syntax/node-part.ts";
import type { ParsedFile } from "../../syntax/parsed-file.ts";
import type { SyntaxNode } from "../../syntax/syntax-node.ts";
import { RuntimeBuiltins } from "../runtime-builtins.ts";
import { FluentChain } from "./fluent-chain.ts";
export class ChainDots {
  private static readonly FREE_PROPERTY = "length";
  private static readonly CAPITAL = /^[A-Z]/;
  private static readonly SELF = new NodeKinds(["ThisExpression", "Super"]);
  private readonly builtins = new RuntimeBuiltins(globalThis);
  private readonly fluent: FluentChain;
  constructor(file: ParsedFile) {
    this.fluent = new FluentChain(new InjectedDatabases(file));
  }
  count(node: SyntaxNode): number {
    return this.fluent.holds(node) ? 1 : this.walk(node);
  }
  private walk(node: SyntaxNode): number {
    return this.inner(node).reduce((total, link) => total + this.count(link), this.cost(node));
  }
  private inner(node: SyntaxNode): SyntaxNode[] {
    return [
      ...node.members(NodePart.OBJECT),
      ...node.members(NodePart.CALLEE),
      ...node.members(NodePart.EXPRESSION),
    ];
  }
  private cost(node: SyntaxNode): number {
    return NodeKinds.MEMBER.contains(node) && !this.isFree(node) ? 1 : 0;
  }
  private isFree(access: SyntaxNode): boolean {
    const isLength = access.nameOf(NodePart.PROPERTY) === ChainDots.FREE_PROPERTY;
    return access.flag(NodePart.COMPUTED) || isLength || this.onRoot(access);
  }
  private onRoot(access: SyntaxNode): boolean {
    const objects = access.members(NodePart.OBJECT);
    return objects.some((object) => this.isRoot(object));
  }
  private isRoot(object: SyntaxNode): boolean {
    return ChainDots.SELF.contains(object) || this.isNamespace(object);
  }
  private isNamespace(object: SyntaxNode): boolean {
    const isClass =
      NodeKinds.IDENTIFIER.contains(object) && ChainDots.CAPITAL.test(object.textOf(NodePart.NAME));
    return isClass || this.builtins.isGlobalReference(object);
  }
}
