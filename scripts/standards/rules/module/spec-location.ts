import { Violations } from "../../report/violations.ts";
import type { ParsedFile } from "../../syntax/parsed-file.ts";
import type { Rule } from "../rule.ts";
export class SpecLocation implements Rule {
  readonly id = "spec-location";
  private static readonly SPEC_NAME = /\.spec\.tsx?$/;
  private readonly message = "specs live under specs/, mirroring the src path";
  check(file: ParsedFile): Violations {
    const finding = { rule: this.id, message: this.message };
    const misplaced = SpecLocation.SPEC_NAME.test(file.path()) && !file.isSpec();
    return new Violations(misplaced ? [file.fileViolation(finding)] : []);
  }
}
