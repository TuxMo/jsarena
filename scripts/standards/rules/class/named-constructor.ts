import { FunctionReturns } from "../../syntax/function/function-returns.ts";
import { NodeKinds } from "../../syntax/kinds/node-kinds.ts";
import { NodePart } from "../../syntax/node-part.ts";
import type { SyntaxNode } from "../../syntax/syntax-node.ts";
import { Unwrapped } from "../../syntax/unwrapped.ts";
export class NamedConstructor {
  private readonly className: string;
  constructor(className: string) {
    this.className = className;
  }
  creates(node: SyntaxNode): boolean {
    const cores = new Unwrapped(node).core();
    return cores.some((core) => this.isNewOfClass(core));
  }
  returnsOnly(declared: SyntaxNode): boolean {
    const values = new FunctionReturns(declared).values();
    return values.length > 0 && values.every((value) => this.creates(value));
  }
  private isNewOfClass(core: SyntaxNode): boolean {
    return NodeKinds.NEW.contains(core) && this.className.length > 0 && this.namesClass(core);
  }
  private namesClass(core: SyntaxNode): boolean {
    const callees = core.members(NodePart.CALLEE);
    return callees.some((callee) => callee.textOf(NodePart.NAME) === this.className);
  }
}
