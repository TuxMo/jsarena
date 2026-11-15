import type { SyntaxNode } from "../../syntax/syntax-node.ts";
import type { Bound } from "./bound.ts";
export class Counted {
  readonly node: SyntaxNode;
  readonly amount: number;
  constructor(node: SyntaxNode, amount: number) {
    this.node = node;
    this.amount = amount;
  }
  within(bound: Bound): boolean {
    return bound.allows(this.amount);
  }
}
