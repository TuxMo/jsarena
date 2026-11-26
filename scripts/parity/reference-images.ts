import type { ReferenceImage } from "./reference-image.ts";

export class ReferenceImages {
  private readonly images: readonly ReferenceImage[];
  constructor(images: readonly ReferenceImage[]) {
    this.images = images;
  }

  verify(): this {
    for (const image of this.images) {
      image.verify();
    }
    return this;
  }

  identities(): readonly string[] {
    return this.images.map((image) => image.identity());
  }
}
