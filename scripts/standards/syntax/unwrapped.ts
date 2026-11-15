import { NodeKinds } from "./kinds/node-kinds.ts";
import { NodePart } from "./node-part.ts";
import type { SyntaxNode } from "./syntax-node.ts";
export class Unwrapped {
  private static readonly WRAPPERS = new NodeKinds([
    "ParenthesizedExpression",
    "TSAsExpression",
    "TSSatisfiesExpression",
    "TSNonNullExpression",
    "TSTypeAssertion",
  ]);
  private readonly node: SyntaxNode;
  constructor(node: SyntaxNode) {
    this.node = node;
  }
  core(): SyntaxNode[] {
    return Unwrapped.WRAPPERS.contains(this.node)
      ? this.inner().flatMap((inner) => new Unwrapped(inner).core())
      : [this.node];
  }
  private inner(): SyntaxNode[] {
    return this.node.members(NodePart.EXPRESSION);
  }
}
