import { NodeKinds } from "../kinds/node-kinds.ts";
import { NodePart } from "../node-part.ts";
import type { SyntaxNode } from "../syntax-node.ts";
export class ClassMembers {
  private static readonly METHODS = new NodeKinds([
    "MethodDefinition",
    "TSAbstractMethodDefinition",
  ]);
  private static readonly STATIC_BLOCK = new NodeKinds(["StaticBlock"]);
  private static readonly CONSTRUCTOR = "constructor";
  private readonly declaration: SyntaxNode;
  constructor(declaration: SyntaxNode) {
    this.declaration = declaration;
  }
  all(): SyntaxNode[] {
    const bodies = this.declaration.members(NodePart.BODY);
    return bodies.flatMap((body) => body.members(NodePart.BODY));
  }
  statics(): SyntaxNode[] {
    return this.all().filter((member) => this.isStatic(member));
  }
  instanceFields(): SyntaxNode[] {
    return this.all().filter(
      (member) => NodeKinds.FIELD.contains(member) && !this.isStatic(member),
    );
  }
  constructors(): SyntaxNode[] {
    return this.all().filter((member) => this.isConstructor(member));
  }
  hasBehaviour(): boolean {
    return this.all().some((member) => !this.isStatic(member) && this.behaves(member));
  }
  private isStatic(member: SyntaxNode): boolean {
    return member.flag(NodePart.STATIC) || ClassMembers.STATIC_BLOCK.contains(member);
  }
  private behaves(member: SyntaxNode): boolean {
    return this.isMethod(member) || this.holdsFunction(member);
  }
  private isMethod(member: SyntaxNode): boolean {
    return ClassMembers.METHODS.contains(member) && !this.isConstructor(member);
  }
  private isConstructor(member: SyntaxNode): boolean {
    return member.textOf(NodePart.KIND) === ClassMembers.CONSTRUCTOR;
  }
  private holdsFunction(member: SyntaxNode): boolean {
    const values = member.members(NodePart.VALUE);
    return (
      NodeKinds.FIELD.contains(member) && values.some((value) => NodeKinds.FUNCTION.contains(value))
    );
  }
}
