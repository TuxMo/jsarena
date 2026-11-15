import { Violations } from "../../report/violations.ts";
import { NodeKinds } from "../../syntax/kinds/node-kinds.ts";
import { NodePart } from "../../syntax/node-part.ts";
import type { ParsedFile } from "../../syntax/parsed-file.ts";
import type { SyntaxNode } from "../../syntax/syntax-node.ts";
import type { Rule } from "../rule.ts";
import { LiteralTables } from "./literal-tables.ts";

export class FunctionMap implements Rule {
  readonly id = "function-map";
  private readonly message =
    "an object literal of functions is a type-code table; use polymorphism";
  check(file: ParsedFile): Violations {
    const finding = { rule: this.id, message: this.message };
    const objects = new LiteralTables(file).objects();
    const maps = objects.filter((node) => this.holdsFunction(node));
    return new Violations(maps.map((node) => file.violation(node, finding)));
  }
  private holdsFunction(literal: SyntaxNode): boolean {
    const entries = literal.members(NodePart.PROPERTIES);
    const values = entries.flatMap((entry) => entry.members(NodePart.VALUE));
    return values.some((value) => NodeKinds.FUNCTION.contains(value));
  }
}
