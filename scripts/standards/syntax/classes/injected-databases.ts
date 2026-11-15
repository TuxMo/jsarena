import { NodeKinds } from "../kinds/node-kinds.ts";
import { NodePart } from "../node-part.ts";
import type { ParsedFile } from "../parsed-file.ts";
import type { SyntaxNode } from "../syntax-node.ts";
import { ClassMembers } from "./class-members.ts";
export class InjectedDatabases {
  private static readonly TYPE = "Database";
  private static readonly PROPERTY = new NodeKinds(["TSParameterProperty"]);
  private readonly fields: readonly string[];
  private readonly parameters: readonly string[];
  constructor(file: ParsedFile) {
    const declarations = file.classes();
    const classes = declarations.map((declaration) => new ClassMembers(declaration));
    this.fields = classes.flatMap((members) => this.fieldNames(members));
    this.parameters = classes.flatMap((members) => this.parameterNames(members));
  }
  isField(name: string): boolean {
    return this.fields.includes(name);
  }
  isParameter(name: string): boolean {
    return this.parameters.includes(name);
  }
  private fieldNames(members: ClassMembers): string[] {
    const instanceFields = members.instanceFields();
    const declared = instanceFields.filter((field) => this.isTyped(field));
    const properties = this.constructorParameters(members).filter((parameter) =>
      InjectedDatabases.PROPERTY.contains(parameter),
    );
    const inner = properties.flatMap((property) => property.members(NodePart.PARAMETER));
    return [...declared.map((field) => field.nameOf(NodePart.KEY)), ...this.named(inner)];
  }
  private parameterNames(members: ClassMembers): string[] {
    return this.named(this.constructorParameters(members));
  }
  private named(parameters: SyntaxNode[]): string[] {
    const typed = parameters.filter((parameter) => this.isTyped(parameter));
    return typed.map((parameter) => parameter.textOf(NodePart.NAME));
  }
  private constructorParameters(members: ClassMembers): SyntaxNode[] {
    const constructors = members.constructors();
    const functions = constructors.flatMap((member) => member.members(NodePart.VALUE));
    return functions.flatMap((value) => value.members(NodePart.PARAMS));
  }
  private isTyped(node: SyntaxNode): boolean {
    const annotations = node.members(NodePart.TYPE_ANNOTATION);
    const types = annotations.flatMap((annotation) => annotation.members(NodePart.TYPE_ANNOTATION));
    return types.some((type) => type.nameOf(NodePart.TYPE_NAME) === InjectedDatabases.TYPE);
  }
}
