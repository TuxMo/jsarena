import { readFileSync } from "node:fs";
import { join } from "node:path";

export class PackageManifest {
  private static readonly FILE = "package.json";
  private readonly directory: string;

  constructor(directory: string) {
    this.directory = directory;
  }

  scripts(): Record<string, string> {
    const text = readFileSync(join(this.directory, PackageManifest.FILE), "utf8");
    return (JSON.parse(text) as { scripts: Record<string, string> }).scripts;
  }
}
