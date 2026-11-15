import { NodeKinds } from "../kinds/node-kinds.ts";
import { NodePart } from "../node-part.ts";
import type { SyntaxNode } from "../syntax-node.ts";
export class FunctionReturns {
  private static readonly RETURN = new NodeKinds(["ReturnStatement"]);
  private readonly declared: SyntaxNode;
  constructor(declared: SyntaxNode) {
    this.declared = declared;
  }
  values(): SyntaxNode[] {
    return this.declared.flag(NodePart.EXPRESSION)
      ? this.declared.members(NodePart.BODY)
      : this.returnedArguments();
  }
  private returnedArguments(): SyntaxNode[] {
    const blocks = this.declared.members(NodePart.BODY);
    const body = blocks.flatMap((block) => block.ownDescendants());
    const returns = body.filter((node) => FunctionReturns.RETURN.contains(node));
    return returns.flatMap((statement) => statement.members(NodePart.ARGUMENT));
  }
}
