import { ExecutableNode } from "../../syntax/executable-node.ts";
import { NodeKinds } from "../../syntax/kinds/node-kinds.ts";
import { NodePart } from "../../syntax/node-part.ts";
import type { ParsedFile } from "../../syntax/parsed-file.ts";
import type { SyntaxNode } from "../../syntax/syntax-node.ts";
import { Counted } from "../limit/counted.ts";
import type { Measure } from "../limit/measure.ts";
export class StatementMeasure implements Measure {
  private static readonly BLOCK = new NodeKinds(["BlockStatement"]);
  private static readonly DECLARING = new NodeKinds([
    "VariableDeclaration",
    "FunctionDeclaration",
    "ClassDeclaration",
  ]);
  readonly unit = "executable statements";
  counts(file: ParsedFile): Counted[] {
    const functions = file.functions();
    return functions.map((node) => new Counted(node, this.statementsOf(node)));
  }
  private statementsOf(node: SyntaxNode): number {
    const bodies = node.members(NodePart.BODY);
    return bodies.flatMap((body) => this.statementsIn(body)).length;
  }
  private statementsIn(body: SyntaxNode): SyntaxNode[] {
    return StatementMeasure.BLOCK.contains(body) ? this.executable(body) : [body];
  }
  private executable(body: SyntaxNode): SyntaxNode[] {
    const own = body.ownDescendants();
    const all = own.filter((node) => this.isExecutable(node));
    const heads = all.flatMap((node) => [
      ...node.members(NodePart.INIT),
      ...node.members(NodePart.LEFT),
    ]);
    return all.filter((node) => !heads.some((head) => this.sameSpan(head, node)));
  }
  private sameSpan(first: SyntaxNode, second: SyntaxNode): boolean {
    const span = first.span();
    return span.equals(second.span());
  }
  private isExecutable(node: SyntaxNode): boolean {
    return new ExecutableNode(node).executes() || StatementMeasure.DECLARING.contains(node);
  }
}
