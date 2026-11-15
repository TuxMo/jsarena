import { NodePart } from "../node-part.ts";
import type { ParsedFile } from "../parsed-file.ts";
import type { SyntaxNode } from "../syntax-node.ts";
import { ClassMembers } from "./class-members.ts";
import { ErrorSubclass } from "./error-subclass.ts";
export class ClassHeritage {
  private readonly file: ParsedFile;
  private readonly declaration: SyntaxNode;
  constructor(file: ParsedFile, declaration: SyntaxNode) {
    this.file = file;
    this.declaration = declaration;
  }
  specializes(): boolean {
    const noStatics = new ClassMembers(this.declaration).statics().length === 0;
    return this.declaration.members(NodePart.SUPER_CLASS).length > 0 && noStatics;
  }
  isExempt(): boolean {
    const error = new ErrorSubclass(this.declaration).exists();
    return this.declares() || error || this.extendsLocalAbstract();
  }
  private extendsLocalAbstract(): boolean {
    const parents = this.declaration.members(NodePart.SUPER_CLASS);
    const names = this.abstractNames();
    return parents.some((parent) => names.includes(parent.textOf(NodePart.NAME)));
  }
  private abstractNames(): string[] {
    const classes = this.file.classes();
    const abstracts = classes.filter((node) => node.flag(NodePart.ABSTRACT));
    return abstracts.map((node) => node.nameOf(NodePart.ID));
  }
  private declares(): boolean {
    const isInterface = this.declaration.members(NodePart.IMPLEMENTS).length > 0;
    return isInterface || this.declaration.flag(NodePart.ABSTRACT);
  }
}
