import { join } from "node:path";
import { BuildFolder } from "./build/folder.ts";
import type { Build } from "./build.ts";
export class RequestedBuilds {
  private readonly distFolder: string;
  private readonly baseFolder: string | undefined;
  constructor(distFolder: string, baseFolder: string | undefined) {
    this.distFolder = distFolder;
    this.baseFolder = baseFolder;
  }
  dist(root: string): Build {
    return new BuildFolder(join(root, this.distFolder)).build();
  }
  base(root: string): Build | undefined {
    if (this.baseFolder === undefined) {
      return undefined;
    }
    return new BuildFolder(join(root, this.baseFolder)).build();
  }
}
