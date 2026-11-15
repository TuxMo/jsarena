import { NodeKinds } from "../../syntax/kinds/node-kinds.ts";
import { NodePart } from "../../syntax/node-part.ts";
import type { SyntaxNode } from "../../syntax/syntax-node.ts";
import { Unwrapped } from "../../syntax/unwrapped.ts";
export class TableLiteral {
  private static readonly OBJECT = new NodeKinds(["ObjectExpression"]);
  private static readonly ARRAY = new NodeKinds(["ArrayExpression"]);
  private static readonly MAP = "Map";
  private readonly cores: SyntaxNode[];
  constructor(node: SyntaxNode) {
    this.cores = new Unwrapped(node).core();
  }
  matches(): boolean {
    return this.isObject() || this.isMap();
  }
  isObject(): boolean {
    return this.cores.some((core) => this.hasProperties(core));
  }
  isMap(): boolean {
    return this.cores.some((core) => this.isMapOfEntries(core));
  }
  private hasProperties(core: SyntaxNode): boolean {
    return TableLiteral.OBJECT.contains(core) && core.members(NodePart.PROPERTIES).length > 0;
  }
  private isMapOfEntries(core: SyntaxNode): boolean {
    return NodeKinds.NEW.contains(core) && this.namesMap(core) && this.hasEntries(core);
  }
  private namesMap(core: SyntaxNode): boolean {
    const callees = core.members(NodePart.CALLEE);
    return callees.some((callee) => callee.textOf(NodePart.NAME) === TableLiteral.MAP);
  }
  private hasEntries(core: SyntaxNode): boolean {
    const argumentsOfNew = core.members(NodePart.ARGUMENTS);
    return argumentsOfNew.some((argument) => TableLiteral.ARRAY.contains(argument));
  }
}
