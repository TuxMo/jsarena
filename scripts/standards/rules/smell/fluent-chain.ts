import type { InjectedDatabases } from "../../syntax/classes/injected-databases.ts";
import { NodeKinds } from "../../syntax/kinds/node-kinds.ts";
import { NodePart } from "../../syntax/node-part.ts";
import type { SyntaxNode } from "../../syntax/syntax-node.ts";
export class FluentChain {
  private static readonly SELF = new NodeKinds(["ThisExpression"]);
  private readonly databases: InjectedDatabases;
  constructor(databases: InjectedDatabases) {
    this.databases = databases;
  }
  holds(node: SyntaxNode): boolean {
    const callees = node.members(NodePart.CALLEE);
    const members = NodeKinds.CALL.contains(node) ? callees : [node];
    return members.some((member) => this.isBuilderLink(member));
  }
  private isBuilderLink(member: SyntaxNode): boolean {
    const objects = NodeKinds.MEMBER.contains(member) ? member.members(NodePart.OBJECT) : [];
    return objects.some((object) => this.isRoot(object) || this.isBuiltCall(object));
  }
  private isBuiltCall(object: SyntaxNode): boolean {
    return NodeKinds.CALL.contains(object) && this.holds(object);
  }
  private isRoot(object: SyntaxNode): boolean {
    return this.isFieldRoot(object) || this.isParameterRoot(object);
  }
  private isParameterRoot(object: SyntaxNode): boolean {
    const isName = NodeKinds.IDENTIFIER.contains(object);
    return isName && this.databases.isParameter(object.textOf(NodePart.NAME));
  }
  private isFieldRoot(object: SyntaxNode): boolean {
    const owners = object.members(NodePart.OBJECT);
    const isSelf = owners.some((owner) => FluentChain.SELF.contains(owner));
    return isSelf && this.databases.isField(object.nameOf(NodePart.PROPERTY));
  }
}
