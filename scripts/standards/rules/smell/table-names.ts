import { NodeKinds } from "../../syntax/kinds/node-kinds.ts";
import { NodePart } from "../../syntax/node-part.ts";
import type { ParsedFile } from "../../syntax/parsed-file.ts";
import type { SyntaxNode } from "../../syntax/syntax-node.ts";
import { Unwrapped } from "../../syntax/unwrapped.ts";
import { TableLiteral } from "./table-literal.ts";

interface Binding {
  readonly name: string;
  readonly value: SyntaxNode;
}
export class TableNames {
  private readonly names: readonly string[];
  constructor(file: ParsedFile) {
    this.names = this.tableNames(this.bindings(file));
  }
  refers(node: SyntaxNode): boolean {
    const cores = new Unwrapped(node).core();
    const names = cores.map((core) => this.referenced(core));
    return names.some((name) => this.names.includes(name));
  }
  private bindings(file: ParsedFile): Binding[] {
    const fields = file.nodes(NodeKinds.FIELD);
    const declarators = file.nodes(NodeKinds.DECLARATOR);
    return [
      ...fields.flatMap((field) => this.bind(field, NodePart.KEY, NodePart.VALUE)),
      ...declarators.flatMap((declarator) => this.bind(declarator, NodePart.ID, NodePart.INIT)),
    ];
  }
  private bind(owner: SyntaxNode, name: NodePart, value: NodePart): Binding[] {
    const values = owner.members(value);
    return values.map((node) => ({ name: owner.nameOf(name), value: node }));
  }
  private tableNames(bindings: readonly Binding[]): string[] {
    const direct = bindings.filter((binding) => new TableLiteral(binding.value).matches());
    const names = direct.map((binding) => binding.name);
    const aliases = bindings.filter((binding) => names.includes(this.referenced(binding.value)));
    return [...names, ...aliases.map((binding) => binding.name)].filter((name) => name.length > 0);
  }
  private referenced(node: SyntaxNode): string {
    return node.textOf(NodePart.NAME) + node.nameOf(NodePart.PROPERTY);
  }
}
