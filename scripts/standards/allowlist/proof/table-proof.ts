import { NodeKinds } from "../../syntax/kinds/node-kinds.ts";
import { NodePart } from "../../syntax/node-part.ts";
import type { SyntaxNode } from "../../syntax/syntax-node.ts";
import type { Proof } from "./proof.ts";
export class TableProof implements Proof {
  private static readonly CONSTRUCTOR = "sqliteTable";
  holds(declared: SyntaxNode): boolean {
    const callees = declared.members(NodePart.CALLEE);
    return NodeKinds.CALL.contains(declared) && callees.some((callee) => this.names(callee));
  }
  private names(callee: SyntaxNode): boolean {
    return callee.textOf(NodePart.NAME) === TableProof.CONSTRUCTOR;
  }
}
