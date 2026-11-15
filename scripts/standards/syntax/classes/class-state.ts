import { NodeKinds } from "../kinds/node-kinds.ts";
import { NodePart } from "../node-part.ts";
import type { SyntaxNode } from "../syntax-node.ts";
import { ClassMembers } from "./class-members.ts";
export class ClassState {
  private static readonly LITERAL = new NodeKinds(["Literal"]);
  private readonly members: ClassMembers;
  constructor(declaration: SyntaxNode) {
    this.members = new ClassMembers(declaration);
  }
  exists(): boolean {
    const fields = this.members.instanceFields();
    return this.takesParameters() || fields.some((field) => this.varies(field));
  }
  private takesParameters(): boolean {
    const constructors = this.members.constructors();
    const functions = constructors.flatMap((member) => member.members(NodePart.VALUE));
    return functions.some((declared) => declared.members(NodePart.PARAMS).length > 0);
  }
  private varies(field: SyntaxNode): boolean {
    const values = field.members(NodePart.VALUE);
    return values.length === 0 || !values.every((value) => ClassState.LITERAL.contains(value));
  }
}
