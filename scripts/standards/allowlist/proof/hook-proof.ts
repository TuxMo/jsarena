import type { SyntaxNode } from "../../syntax/syntax-node.ts";
import { HookCall } from "./hook-call.ts";
import type { Proof } from "./proof.ts";
export class HookProof implements Proof {
  holds(declared: SyntaxNode): boolean {
    const nodes = declared.descendants();
    return nodes.some((node) => new HookCall(node).matches());
  }
}
