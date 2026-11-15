import type { ParsedFile } from "../../syntax/parsed-file.ts";
import type { Counted } from "./counted.ts";
export interface Measure {
  readonly unit: string;
  counts(file: ParsedFile): Counted[];
}
