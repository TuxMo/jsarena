import type { SourceFile } from "./source-file.ts";
export class RuleScope {
  readonly id: string;
  private readonly folder: string;
  constructor(id: string, folder: string) {
    this.id = id;
    this.folder = folder;
  }
  covers(file: SourceFile): boolean {
    return file.isIn(this.folder);
  }
}
