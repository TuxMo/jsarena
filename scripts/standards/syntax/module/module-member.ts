import { ExecutableNode } from "../executable-node.ts";
import { NodeKinds } from "../kinds/node-kinds.ts";
import type { SyntaxNode } from "../syntax-node.ts";
import { type Declared, ModuleValues } from "./module-values.ts";
export class ModuleMember {
  private readonly statement: SyntaxNode;
  constructor(statement: SyntaxNode) {
    this.statement = statement;
  }
  isExported(): boolean {
    return NodeKinds.EXPORT.contains(this.statement);
  }
  executes(): boolean {
    return new ExecutableNode(this.statement).executes();
  }
  anchor(): SyntaxNode {
    return this.statement;
  }
  functions(): Declared[] {
    const values = this.values();
    return values.filter((value) => NodeKinds.FUNCTION.contains(value.node));
  }
  constants(): Declared[] {
    const values = this.values();
    return values.filter((value) => !this.isOwned(value.node));
  }
  private isOwned(node: SyntaxNode): boolean {
    return NodeKinds.FUNCTION.contains(node) || NodeKinds.CLASS.contains(node);
  }
  private values(): Declared[] {
    return new ModuleValues(this.statement).all();
  }
}
