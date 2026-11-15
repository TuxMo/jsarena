import type { ParsedFile } from "../../syntax/parsed-file.ts";
import { Counted } from "../limit/counted.ts";
import type { Measure } from "../limit/measure.ts";
export class ClassLengthMeasure implements Measure {
  readonly unit = "lines";
  counts(file: ParsedFile): Counted[] {
    const classes = file.classes();
    return classes.map((node) => new Counted(node, file.lineCount(node)));
  }
}
