import { NodeKinds } from "../syntax/kinds/node-kinds.ts";
import { NodePart } from "../syntax/node-part.ts";
import type { SyntaxNode } from "../syntax/syntax-node.ts";
export class RuntimeBuiltins {
  private static readonly PROTOTYPES: readonly object[] = [
    Array.prototype,
    String.prototype,
    Object.prototype,
    Map.prototype,
    Set.prototype,
    Promise.prototype,
    Number.prototype,
    Function.prototype,
  ];
  private readonly scope: object;
  constructor(scope: object) {
    this.scope = scope;
  }
  hasGlobal(name: string): boolean {
    return Object.hasOwn(this.scope, name);
  }
  hasMethod(name: string): boolean {
    return RuntimeBuiltins.PROTOTYPES.some((prototype) => Object.hasOwn(prototype, name));
  }
  isGlobalReference(node: SyntaxNode): boolean {
    return NodeKinds.IDENTIFIER.contains(node) && this.hasGlobal(node.textOf(NodePart.NAME));
  }
}
