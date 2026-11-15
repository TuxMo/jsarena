import { Violations } from "../../report/violations.ts";
import { NodeKinds } from "../../syntax/kinds/node-kinds.ts";
import { NodePart } from "../../syntax/node-part.ts";
import type { ParsedFile } from "../../syntax/parsed-file.ts";
import type { SyntaxNode } from "../../syntax/syntax-node.ts";
import type { Rule } from "../rule.ts";
import { LiteralTables } from "./literal-tables.ts";
export class LookupMap implements Rule {
  private static readonly READ = "get";
  readonly id = "lookup-map";
  private readonly message =
    "a literal table (object or Map) read by a code is a type-code table; use polymorphism";
  check(file: ParsedFile): Violations {
    const finding = { rule: this.id, message: this.message };
    const tables = new LiteralTables(file);
    const reads = [...this.indexed(file, tables), ...this.fetched(file, tables), ...tables.maps()];
    return new Violations(reads.map((node) => file.violation(node, finding)));
  }
  private indexed(file: ParsedFile, tables: LiteralTables): SyntaxNode[] {
    const accesses = file.nodes(NodeKinds.MEMBER);
    return accesses.filter(
      (access) => access.flag(NodePart.COMPUTED) && this.onTable(access, tables),
    );
  }
  private fetched(file: ParsedFile, tables: LiteralTables): SyntaxNode[] {
    const calls = file.nodes(NodeKinds.CALL);
    return calls.filter((call) => this.callsRead(call, tables));
  }
  private callsRead(call: SyntaxNode, tables: LiteralTables): boolean {
    const callees = call.members(NodePart.CALLEE);
    return callees.some((callee) => this.isRead(callee, tables));
  }
  private isRead(callee: SyntaxNode, tables: LiteralTables): boolean {
    const isGet = callee.nameOf(NodePart.PROPERTY) === LookupMap.READ;
    return NodeKinds.MEMBER.contains(callee) && isGet && this.onTable(callee, tables);
  }
  private onTable(access: SyntaxNode, tables: LiteralTables): boolean {
    const objects = access.members(NodePart.OBJECT);
    return objects.some((object) => tables.isTable(object));
  }
}
