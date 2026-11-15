import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { gzipSync } from "node:zlib";
import { Build } from "../build.ts";
import { AssetId } from "./asset-id.ts";
import { AssetSize } from "./asset-size.ts";
import { Group } from "./group.ts";
import { SizedFile } from "./sized-file.ts";
export class BuildFolder {
  private static readonly ASSETS = "assets";
  private static readonly INDEX = "index.html";
  private static readonly ASSET_REFERENCE = /(?:src|href)="\/assets\/([^"]+)"/g;
  private static readonly CONTENT_HASH = /-[\w-]{8}(\.[a-z]+)$/;
  private static readonly WEBASSEMBLY = ".wasm";
  private static readonly GZIP_LEVEL = 9;
  private readonly directory: string;
  constructor(directory: string) {
    this.directory = directory;
  }
  build(): Build {
    const landing = this.landingFiles();
    const names = readdirSync(join(this.directory, BuildFolder.ASSETS));
    const files = names.map((name) => this.sized(name, landing));
    files.sort((first, second) => first.compareTo(second));
    return new Build(files);
  }
  private landingFiles(): ReadonlySet<string> {
    const references = this.index().matchAll(BuildFolder.ASSET_REFERENCE);
    return new Set([...references].map(([, file]) => file as string));
  }
  private index(): string {
    const index = join(this.directory, BuildFolder.INDEX);
    if (!existsSync(index)) {
      throw new Error(`Run pnpm build first: ${index} is missing`);
    }
    return readFileSync(index, "utf8");
  }
  private groupOf(file: string, landing: ReadonlySet<string>): Group {
    if (file.endsWith(BuildFolder.WEBASSEMBLY)) {
      return Group.RUNTIME;
    }
    return landing.has(file) ? Group.LANDING : Group.LAZY;
  }
  private sized(file: string, landing: ReadonlySet<string>): SizedFile {
    const content = readFileSync(join(this.directory, BuildFolder.ASSETS, file));
    const gzip = gzipSync(content, { level: BuildFolder.GZIP_LEVEL }).length;
    const name = file.replace(BuildFolder.CONTENT_HASH, "$1");
    const id = new AssetId(name, this.groupOf(file, landing));
    return new SizedFile(id, new AssetSize(content.length, gzip));
  }
}
