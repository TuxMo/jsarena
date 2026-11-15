import { Violations } from "../../report/violations.ts";
import { NodeKinds } from "../../syntax/kinds/node-kinds.ts";
import { NodePart } from "../../syntax/node-part.ts";
import type { ParsedFile } from "../../syntax/parsed-file.ts";
import type { SyntaxNode } from "../../syntax/syntax-node.ts";
import type { Rule } from "../rule.ts";

export class NamespaceBan implements Rule {
  readonly id = "namespace";
  private static readonly KEYWORD = "namespace";
  private static readonly DECLARATIONS = new NodeKinds(["TSModuleDeclaration"]);
  private readonly message = "namespaces bundle functions and constants; use a class";
  check(file: ParsedFile): Violations {
    const finding = { rule: this.id, message: this.message };
    const modules = file.nodes(NamespaceBan.DECLARATIONS);
    const spaces = modules.filter((node) => this.declares(node));
    return new Violations(spaces.map((node) => file.violation(node, finding)));
  }
  private declares(node: SyntaxNode): boolean {
    return node.textOf(NodePart.KIND) === NamespaceBan.KEYWORD;
  }
}
