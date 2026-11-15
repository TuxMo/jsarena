import { NodeKinds } from "../kinds/node-kinds.ts";
import { NodePart } from "../node-part.ts";
import type { SyntaxNode } from "../syntax-node.ts";
import { ClassMembers } from "./class-members.ts";
export class ErrorSubclass {
  private static readonly ERROR_NAME = /Error$/;
  private static readonly SUPER = new NodeKinds(["Super"]);
  private readonly declaration: SyntaxNode;
  constructor(declaration: SyntaxNode) {
    this.declaration = declaration;
  }
  exists(): boolean {
    const parents = this.declaration.members(NodePart.SUPER_CLASS);
    const isError = parents.some((parent) =>
      ErrorSubclass.ERROR_NAME.test(parent.textOf(NodePart.NAME)),
    );
    return isError && this.passesData();
  }
  private passesData(): boolean {
    const constructors = new ClassMembers(this.declaration).constructors();
    return (
      constructors.length === 0 || constructors.some((member) => this.callsSuperWithData(member))
    );
  }
  private callsSuperWithData(declared: SyntaxNode): boolean {
    const nodes = declared.descendants();
    const calls = nodes.filter((node) => NodeKinds.CALL.contains(node));
    return calls.some((call) => this.isSuperWithData(call));
  }
  private isSuperWithData(call: SyntaxNode): boolean {
    const callees = call.members(NodePart.CALLEE);
    const hasData = call.members(NodePart.ARGUMENTS).length > 0;
    return hasData && callees.some((callee) => ErrorSubclass.SUPER.contains(callee));
  }
}
