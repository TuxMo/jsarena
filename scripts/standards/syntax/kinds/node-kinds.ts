import type { SyntaxNode } from "../syntax-node.ts";
export class NodeKinds {
  static readonly FUNCTION = new NodeKinds([
    "FunctionDeclaration",
    "FunctionExpression",
    "ArrowFunctionExpression",
  ]);
  static readonly CLASS = new NodeKinds(["ClassDeclaration", "ClassExpression"]);
  static readonly CONTROL = new NodeKinds([
    "IfStatement",
    "ForStatement",
    "ForInStatement",
    "ForOfStatement",
    "WhileStatement",
    "DoWhileStatement",
    "SwitchStatement",
    "TryStatement",
  ]);
  static readonly FIELD = new NodeKinds(["PropertyDefinition", "AccessorProperty"]);
  static readonly CALL = new NodeKinds(["CallExpression"]);
  static readonly MEMBER = new NodeKinds(["MemberExpression"]);
  static readonly NEW = new NodeKinds(["NewExpression"]);
  static readonly IDENTIFIER = new NodeKinds(["Identifier"]);
  static readonly CONDITIONAL = new NodeKinds(["ConditionalExpression"]);
  static readonly EXPORT = new NodeKinds(["ExportNamedDeclaration", "ExportDefaultDeclaration"]);
  static readonly DECLARATOR = new NodeKinds(["VariableDeclarator"]);
  private readonly names: readonly string[];
  constructor(names: readonly string[]) {
    this.names = names;
  }
  contains(node: SyntaxNode): boolean {
    return node.isOneOf(this.names);
  }
  plus(other: NodeKinds): NodeKinds {
    return new NodeKinds([...this.names, ...other.names]);
  }
}
