import { posix } from "node:path";
import { SourceTree } from "../source/source-tree.ts";
import { type Folder, Folders } from "./rules/folder/folders.ts";
import { SourceFile } from "./syntax/source-file.ts";

export class ProjectFiles {
  private static readonly DEFAULT_ROOTS = ["src", "scripts"];
  private readonly tree: SourceTree;

  constructor(root: string) {
    this.tree = new SourceTree(root);
  }

  sources(paths: readonly string[]): SourceFile[] {
    const roots = paths.length === 0 ? ProjectFiles.DEFAULT_ROOTS : paths;
    const found = this.tree.sources(roots);
    return found.map((path) => new SourceFile(path, this.tree.text(path)));
  }

  folders(paths: readonly string[]): Folders {
    const groups = [...Map.groupBy(paths, (path) => posix.dirname(path))];
    return new Folders(new Map(groups.map(([name, files]) => [name, this.folderOf(name, files)])));
  }

  private folderOf(name: string, files: readonly string[]): Folder {
    return {
      lead: files.reduce((lead, path) => (path.localeCompare(lead) < 0 ? path : lead)),
      size: this.tree.sourceCountIn(name),
    };
  }
}
