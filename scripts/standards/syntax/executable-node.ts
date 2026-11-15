import { NodeKinds } from "./kinds/node-kinds.ts";
import type { SyntaxNode } from "./syntax-node.ts";
export class ExecutableNode {
  private static readonly COMMANDS = new NodeKinds([
    "ExpressionStatement",
    "ReturnStatement",
    "ThrowStatement",
    "BreakStatement",
    "ContinueStatement",
    "LabeledStatement",
    "DebuggerStatement",
    "WithStatement",
  ]);
  private readonly node: SyntaxNode;
  constructor(node: SyntaxNode) {
    this.node = node;
  }
  executes(): boolean {
    return NodeKinds.CONTROL.contains(this.node) || ExecutableNode.COMMANDS.contains(this.node);
  }
}
