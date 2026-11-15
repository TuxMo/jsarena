import { SourceTree } from "../source/source-tree.ts";
import { BoundaryRules } from "./rules.ts";
import { SourceFile } from "./source-file.ts";
import type { Violation } from "./violation.ts";

export class SourceScan {
  private static readonly SOURCE_FOLDER = "src";
  private readonly tree: SourceTree;

  constructor(root: string) {
    this.tree = new SourceTree(root);
  }

  violations(): Violation[] {
    const rules = BoundaryRules.standard();
    const paths = this.tree.sources([SourceScan.SOURCE_FOLDER]);
    return paths.flatMap((path) => rules.violationsIn(this.read(path)));
  }

  private read(path: string): SourceFile {
    return new SourceFile(path, this.tree.text(path));
  }
}
