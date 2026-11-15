import { HookCall } from "../../allowlist/proof/hook-call.ts";
import { NodeKinds } from "../../syntax/kinds/node-kinds.ts";
import { NodePart } from "../../syntax/node-part.ts";
import type { SyntaxNode } from "../../syntax/syntax-node.ts";
import { RuntimeBuiltins } from "../runtime-builtins.ts";

export class HookCalls {
  private readonly builtins = new RuntimeBuiltins(globalThis);
  permits(call: SyntaxNode): boolean {
    return new HookCall(call).matches() || this.isInstanceMethod(call);
  }
  private isInstanceMethod(call: SyntaxNode): boolean {
    const callees = call.members(NodePart.CALLEE);
    return callees.some((callee) => this.isInstanceAccess(callee));
  }
  private isInstanceAccess(callee: SyntaxNode): boolean {
    const builtinName = this.builtins.hasMethod(callee.nameOf(NodePart.PROPERTY));
    return NodeKinds.MEMBER.contains(callee) && !builtinName && !this.onGlobal(callee);
  }
  private onGlobal(callee: SyntaxNode): boolean {
    const receivers = callee.members(NodePart.OBJECT);
    return receivers.some((receiver) => this.builtins.isGlobalReference(receiver));
  }
}
