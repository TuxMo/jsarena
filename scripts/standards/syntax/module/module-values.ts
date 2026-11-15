import { NodeKinds } from "../kinds/node-kinds.ts";
import { NodePart } from "../node-part.ts";
import type { SyntaxNode } from "../syntax-node.ts";
export interface Declared {
  readonly name: string;
  readonly node: SyntaxNode;
}
export class ModuleValues {
  private static readonly DEFAULT_NAME = "default";
  private static readonly DEFAULT_EXPORT = new NodeKinds(["ExportDefaultDeclaration"]);
  private static readonly VARIABLE = new NodeKinds(["VariableDeclaration"]);
  private static readonly TYPES = new NodeKinds([
    "TSInterfaceDeclaration",
    "TSTypeAliasDeclaration",
  ]);
  private readonly statement: SyntaxNode;
  constructor(statement: SyntaxNode) {
    this.statement = statement;
  }
  all(): Declared[] {
    return this.declarations().flatMap((declaration) => this.valuesOf(declaration));
  }
  private declarations(): SyntaxNode[] {
    return NodeKinds.EXPORT.contains(this.statement)
      ? this.statement.members(NodePart.DECLARATION)
      : [this.statement];
  }
  private valuesOf(declaration: SyntaxNode): Declared[] {
    return ModuleValues.VARIABLE.contains(declaration)
      ? this.declared(declaration)
      : this.named(declaration);
  }
  private declared(declaration: SyntaxNode): Declared[] {
    const declarators = declaration.members(NodePart.DECLARATIONS);
    return declarators.flatMap((declarator) => this.initialised(declarator));
  }
  private initialised(declarator: SyntaxNode): Declared[] {
    const name = declarator.nameOf(NodePart.ID);
    const values = declarator.members(NodePart.INIT);
    return values.map((node) => ({ name, node }));
  }
  private named(declaration: SyntaxNode): Declared[] {
    return NodeKinds.FUNCTION.contains(declaration)
      ? [{ name: declaration.nameOf(NodePart.ID), node: declaration }]
      : this.defaulted(declaration);
  }
  private isReference(declaration: SyntaxNode): boolean {
    const isOther =
      NodeKinds.CLASS.contains(declaration) || NodeKinds.IDENTIFIER.contains(declaration);
    return isOther || ModuleValues.TYPES.contains(declaration);
  }
  private defaulted(declaration: SyntaxNode): Declared[] {
    const isDefault = ModuleValues.DEFAULT_EXPORT.contains(this.statement);
    const isValue = isDefault && !this.isReference(declaration);
    return isValue ? [{ name: ModuleValues.DEFAULT_NAME, node: declaration }] : [];
  }
}
