import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

export class ReferenceImage {
  private readonly path: string;
  private readonly checksum: string;
  constructor(path: string, checksum: string) {
    this.path = path;
    this.checksum = checksum;
  }

  verify(): void {
    if (this.actualChecksum() === this.checksum) {
      return;
    }
    throw new Error(`Reference checksum differs: ${this.displayPath()}`);
  }

  identity(): string {
    return `${this.referenceName()}:${this.displayPath()}`;
  }

  private actualChecksum(): string {
    const hash = createHash("sha256");
    hash.update(readFileSync(this.path));
    return hash.digest("hex");
  }

  private displayPath(): string {
    const start = this.path.indexOf("docs/design/references/");
    return this.path.slice(start);
  }

  private referenceName(): string {
    const relative = this.displayPath().replace("docs/design/references/", "");
    return relative.replace(".png", "");
  }
}
