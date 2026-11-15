import { NodePart } from "../../syntax/node-part.ts";
import type { ParsedFile } from "../../syntax/parsed-file.ts";
import { Counted } from "../limit/counted.ts";
import type { Measure } from "../limit/measure.ts";
export class ParameterMeasure implements Measure {
  readonly unit = "parameters";
  counts(file: ParsedFile): Counted[] {
    const functions = file.functions();
    return functions.map((node) => new Counted(node, node.members(NodePart.PARAMS).length));
  }
}
