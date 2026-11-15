import { FunctionReturns } from "../../syntax/function/function-returns.ts";
import { NodeKinds } from "../../syntax/kinds/node-kinds.ts";
import type { SyntaxNode } from "../../syntax/syntax-node.ts";
import type { Proof } from "./proof.ts";
export class RenderingProof implements Proof {
  private static readonly JSX = new NodeKinds(["JSXElement", "JSXFragment"]);
  holds(declared: SyntaxNode): boolean {
    const values = new FunctionReturns(declared).values();
    return values.some((value) => this.renders(value));
  }
  private renders(value: SyntaxNode): boolean {
    const isFunction = NodeKinds.FUNCTION.contains(value);
    return (
      !isFunction &&
      [value, ...value.ownDescendants()].some((node) => RenderingProof.JSX.contains(node))
    );
  }
}
