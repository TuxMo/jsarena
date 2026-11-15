import { NodeKinds } from "../kinds/node-kinds.ts";
import { NodePart } from "../node-part.ts";
import type { ParsedFile } from "../parsed-file.ts";
import type { SyntaxNode } from "../syntax-node.ts";
import { Unwrapped } from "../unwrapped.ts";
export class ClassName {
  private readonly file: ParsedFile;
  private readonly declaration: SyntaxNode;
  constructor(file: ParsedFile, declaration: SyntaxNode) {
    this.file = file;
    this.declaration = declaration;
  }
  value(): string {
    const named = this.declaration.nameOf(NodePart.ID);
    return named.length > 0 ? named : this.bound();
  }
  private bound(): string {
    const declarators = this.file.nodes(NodeKinds.DECLARATOR);
    const holders = declarators.filter((declarator) => this.initialises(declarator));
    const names = holders.map((declarator) => declarator.nameOf(NodePart.ID));
    return names.join("");
  }
  private initialises(declarator: SyntaxNode): boolean {
    const initial = declarator.members(NodePart.INIT);
    const values = initial.flatMap((value) => new Unwrapped(value).core());
    const span = this.declaration.span();
    return values.some((value) => span.equals(value.span()));
  }
}
