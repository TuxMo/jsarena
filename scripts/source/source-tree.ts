import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, posix } from "node:path";

export class SourceTree {
  private static readonly SOURCE = /\.(ts|tsx|mts|cts|js|jsx)$/;
  private static readonly VENDORED = "node_modules";
  private static readonly NOT_HOST_CODE = /(^|\/)(node_modules|guest)\//;
  private readonly root: string;

  constructor(root: string) {
    this.root = root;
  }

  sources(paths: readonly string[]): string[] {
    const found = paths.flatMap((path) => this.pathsUnder(posix.normalize(path)));
    return found.filter((path) => this.isSource(path));
  }

  text(path: string): string {
    return readFileSync(join(this.root, path), "utf8");
  }

  sourceCountIn(folder: string): number {
    const entries = readdirSync(join(this.root, folder), { withFileTypes: true });
    return entries.filter((entry) => entry.isFile() && SourceTree.SOURCE.test(entry.name)).length;
  }

  private pathsUnder(path: string): string[] {
    const isFolder = statSync(join(this.root, path)).isDirectory();
    return isFolder ? this.entriesIn(path).flatMap((child) => this.pathsUnder(child)) : [path];
  }

  private isSource(path: string): boolean {
    return SourceTree.SOURCE.test(path) && !SourceTree.NOT_HOST_CODE.test(path);
  }

  private entriesIn(folder: string): string[] {
    const entries = readdirSync(join(this.root, folder), { withFileTypes: true });
    const owned = entries.filter((entry) => entry.name !== SourceTree.VENDORED);
    return owned.map((entry) => posix.join(folder, entry.name));
  }
}
