import { NodeKinds } from "../../syntax/kinds/node-kinds.ts";
import { NodePart } from "../../syntax/node-part.ts";
import type { SyntaxNode } from "../../syntax/syntax-node.ts";
export class HookCall {
  private static readonly HOOK_NAME = /^use[A-Z]/;
  private readonly node: SyntaxNode;
  constructor(node: SyntaxNode) {
    this.node = node;
  }
  matches(): boolean {
    return NodeKinds.CALL.contains(this.node) && this.namesHook();
  }
  private namesHook(): boolean {
    const callees = this.node.members(NodePart.CALLEE);
    return callees.some((callee) => this.names(callee));
  }
  private names(callee: SyntaxNode): boolean {
    return HookCall.HOOK_NAME.test(this.calledName(callee));
  }
  private calledName(callee: SyntaxNode): string {
    return NodeKinds.MEMBER.contains(callee)
      ? callee.nameOf(NodePart.PROPERTY)
      : callee.textOf(NodePart.NAME);
  }
}
