import { NodeKinds } from "../../syntax/kinds/node-kinds.ts";
import { NodePart } from "../../syntax/node-part.ts";
import type { ParsedFile } from "../../syntax/parsed-file.ts";
import type { SyntaxNode } from "../../syntax/syntax-node.ts";
import { Unwrapped } from "../../syntax/unwrapped.ts";
import { TableLiteral } from "./table-literal.ts";
import { TableNames } from "./table-names.ts";
export class LiteralTables {
  private readonly file: ParsedFile;
  private readonly names: TableNames;
  constructor(file: ParsedFile) {
    this.file = file;
    this.names = new TableNames(file);
  }
  objects(): SyntaxNode[] {
    const members = this.file.moduleMembers();
    const modules = members.flatMap((member) => member.constants());
    const values = [...this.fieldValues(), ...modules.map((declared) => declared.node)];
    const literals = values.flatMap((value) => new Unwrapped(value).core());
    return literals.filter((literal) => new TableLiteral(literal).isObject());
  }
  maps(): SyntaxNode[] {
    const fields = this.file.nodes(NodeKinds.FIELD);
    return fields.filter((field) => this.holdsMap(field));
  }
  isTable(node: SyntaxNode): boolean {
    return new TableLiteral(node).matches() || this.names.refers(node);
  }
  private holdsMap(field: SyntaxNode): boolean {
    const values = field.members(NodePart.VALUE);
    return values.some((value) => new TableLiteral(value).isMap());
  }
  private fieldValues(): SyntaxNode[] {
    const fields = this.file.nodes(NodeKinds.FIELD);
    return fields.flatMap((field) => field.members(NodePart.VALUE));
  }
}
