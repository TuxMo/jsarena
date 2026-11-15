import type { Violations } from "../report/violations.ts";
import type { ParsedFile } from "../syntax/parsed-file.ts";

export interface Rule {
  check(file: ParsedFile): Violations;
}
