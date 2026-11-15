import { posix } from "node:path";
import { Place } from "../../report/place.ts";
import { Violation } from "../../report/violation.ts";
import { Violations } from "../../report/violations.ts";
import type { ParsedFile } from "../../syntax/parsed-file.ts";
import type { Rule } from "../rule.ts";
import type { Folders } from "./folders.ts";

export class FolderLimit implements Rule {
  private static readonly ID = "folder-size";
  private static readonly LIMIT = 10;
  private readonly folders: Folders;
  constructor(folders: Folders) {
    this.folders = folders;
  }
  check(file: ParsedFile): Violations {
    const size = this.folders.sizeLedBy(file.path());
    return new Violations(size > FolderLimit.LIMIT ? [this.violation(file.path(), size)] : []);
  }
  private violation(path: string, size: number): Violation {
    const message = `${size} files; the limit is ${FolderLimit.LIMIT}`;
    return new Violation(new Place(posix.dirname(path), 1), { rule: FolderLimit.ID, message });
  }
}
