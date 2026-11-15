import type { SyntaxNode } from "../../syntax/syntax-node.ts";

export interface Proof {
  holds(declared: SyntaxNode): boolean;
}
