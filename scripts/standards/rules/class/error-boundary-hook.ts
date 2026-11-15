import { NodePart } from "../../syntax/node-part.ts";
import type { SyntaxNode } from "../../syntax/syntax-node.ts";
export class ErrorBoundaryHook {
  private static readonly PARENT = "Component";
  private static readonly METHOD = "getDerivedStateFromError";
  private readonly declaration: SyntaxNode;
  constructor(declaration: SyntaxNode) {
    this.declaration = declaration;
  }
  allows(member: SyntaxNode): boolean {
    return this.extendsComponent() && member.nameOf(NodePart.KEY) === ErrorBoundaryHook.METHOD;
  }
  private extendsComponent(): boolean {
    const parents = this.declaration.members(NodePart.SUPER_CLASS);
    return parents.some((parent) => parent.textOf(NodePart.NAME) === ErrorBoundaryHook.PARENT);
  }
}
