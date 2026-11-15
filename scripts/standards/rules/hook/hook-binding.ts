import type { Allowlist } from "../../allowlist/allowlist.ts";
import { Violations } from "../../report/violations.ts";
import { NodeKinds } from "../../syntax/kinds/node-kinds.ts";
import type { ParsedFile } from "../../syntax/parsed-file.ts";
import type { SyntaxNode } from "../../syntax/syntax-node.ts";
import type { Rule } from "../rule.ts";
import { HookCalls } from "./hook-calls.ts";

export class HookBinding implements Rule {
  private static readonly ID = "hook-logic";
  private static readonly OPERATORS = new NodeKinds([
    "LogicalExpression",
    "BinaryExpression",
    "AwaitExpression",
    "ChainExpression",
    "TSNonNullExpression",
  ]);
  private readonly allowlist: Allowlist;
  private readonly calls = new HookCalls();
  constructor(allowlist: Allowlist) {
    this.allowlist = allowlist;
  }
  check(file: ParsedFile): Violations {
    const message =
      "a hook only binds state or effects to a class; it must not branch, await, or call anything but hooks and instance methods";
    const logic = this.hooks(file).flatMap((hook) => this.logicIn(hook));
    return new Violations(
      logic.map((node) => file.violation(node, { rule: HookBinding.ID, message })),
    );
  }
  private hooks(file: ParsedFile): SyntaxNode[] {
    const members = file.moduleMembers();
    const exported = members.filter((member) => member.isExported());
    const functions = exported.flatMap((member) => member.functions());
    const hooks = functions.filter((declared) => this.allowlist.isHook(file.path(), declared.name));
    return hooks.map((declared) => declared.node);
  }
  private logicIn(hook: SyntaxNode): SyntaxNode[] {
    const nodes = hook.descendants();
    return [
      ...nodes.filter((node) => this.isBranching(node)),
      ...nodes.filter((node) => this.isForeignCall(node)),
    ];
  }
  private isBranching(node: SyntaxNode): boolean {
    return (
      NodeKinds.CONTROL.contains(node) ||
      NodeKinds.CONDITIONAL.contains(node) ||
      HookBinding.OPERATORS.contains(node)
    );
  }
  private isForeignCall(node: SyntaxNode): boolean {
    return NodeKinds.CALL.contains(node) && !this.calls.permits(node);
  }
}
