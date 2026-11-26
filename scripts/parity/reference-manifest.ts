import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ReferenceImage } from "./reference-image.ts";
import { ReferenceImages } from "./reference-images.ts";

export class ReferenceManifest {
  private static readonly RECORD = /`(references\/[^"]+?\.png)` \| `([a-f0-9]{64})`/g;
  private readonly root: string;
  constructor(root: string) {
    this.root = root;
  }

  verified(): ReferenceImages {
    return this.images().verify();
  }

  private images(): ReferenceImages {
    const matches = this.text().matchAll(ReferenceManifest.RECORD);
    const images = Array.from(matches, (match) => this.image(match));
    if (images.length > 0) {
      return new ReferenceImages(images);
    }
    throw new Error("Reference manifest contains no image records");
  }

  private image(match: RegExpMatchArray): ReferenceImage {
    const [, relativePath = "", checksum = ""] = match;
    return new ReferenceImage(join(this.root, "docs/design", relativePath), checksum);
  }

  private text(): string {
    return readFileSync(join(this.root, "docs/design/reference-manifest.md"), "utf8");
  }
}
