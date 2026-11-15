import { ClassMembers } from "../../syntax/classes/class-members.ts";
import { NodeKinds } from "../../syntax/kinds/node-kinds.ts";
import { NodePart } from "../../syntax/node-part.ts";
import type { ParsedFile } from "../../syntax/parsed-file.ts";
import type { SyntaxNode } from "../../syntax/syntax-node.ts";
import { Counted } from "../limit/counted.ts";
import type { Measure } from "../limit/measure.ts";
export class FieldMeasure implements Measure {
  private static readonly PARAMETER_PROPERTY = new NodeKinds(["TSParameterProperty"]);
  readonly unit = "instance fields";
  counts(file: ParsedFile): Counted[] {
    const classes = file.classes();
    return classes.map((node) => new Counted(node, this.fieldsOf(node)));
  }
  private fieldsOf(node: SyntaxNode): number {
    const members = new ClassMembers(node).all();
    const declared = members.filter((member) => this.isInstanceField(member));
    return declared.length + members.flatMap((member) => this.parameterProperties(member)).length;
  }
  private isInstanceField(member: SyntaxNode): boolean {
    return NodeKinds.FIELD.contains(member) && !member.flag(NodePart.STATIC);
  }
  private parameterProperties(member: SyntaxNode): SyntaxNode[] {
    const values = member.members(NodePart.VALUE);
    const parameters = values.flatMap((value) => value.members(NodePart.PARAMS));
    return parameters.filter((parameter) => FieldMeasure.PARAMETER_PROPERTY.contains(parameter));
  }
}
