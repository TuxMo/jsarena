import { Violations } from "../../report/violations.ts";
import { NodeKinds } from "../../syntax/kinds/node-kinds.ts";
import type { ParsedFile } from "../../syntax/parsed-file.ts";
import type { SyntaxNode } from "../../syntax/syntax-node.ts";
import type { Rule } from "../rule.ts";
import { ChainDots } from "./chain-dots.ts";
export class MessageChain implements Rule {
  private static readonly ID = "message-chain";
  private static readonly LINKS = NodeKinds.MEMBER.plus(NodeKinds.CALL);
  private static readonly LIMIT = 1;
  private static readonly MESSAGE =
    "more than one dot through objects; tell the neighbour, do not navigate";
  check(file: ParsedFile): Violations {
    const finding = { rule: MessageChain.ID, message: MessageChain.MESSAGE };
    const long = this.longChains(file);
    const outer = long.filter((node) => !this.insideAny(node, long));
    return new Violations(outer.map((node) => file.violation(node, finding)));
  }
  private longChains(file: ParsedFile): SyntaxNode[] {
    const dots = new ChainDots(file);
    const links = file.nodes(MessageChain.LINKS);
    return links.filter((node) => dots.count(node) > MessageChain.LIMIT);
  }
  private insideAny(node: SyntaxNode, chains: readonly SyntaxNode[]): boolean {
    const spans = chains.map((other) => other.span());
    return spans.some((span) => span.encloses(node.span()));
  }
}
