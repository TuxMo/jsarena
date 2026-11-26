import { copyFileSync, mkdirSync } from "node:fs";
import type { Metadata } from "sharp";
import sharp from "sharp";
import { type PixelResult, PixelStatistics } from "./pixel-statistics.ts";
import { ReviewImages } from "./review-images.ts";

export class ImageComparison {
  constructor(
    private readonly reference: string,
    private readonly actual: string,
  ) {}

  async write(folder: string): Promise<PixelResult> {
    mkdirSync(folder, { recursive: true });
    await this.assertDimensions();
    copyFileSync(this.actual, `${folder}/actual.png`);
    await new ReviewImages(this.reference, this.actual).write(folder);
    return this.measure();
  }

  private async assertDimensions(): Promise<void> {
    const reference = await this.metadata(this.reference);
    const actual = await this.metadata(this.actual);
    if (reference.width === actual.width && reference.height === actual.height) {
      return;
    }
    throw new Error("Reference and actual dimensions differ");
  }

  private async measure(): Promise<PixelResult> {
    const reference = await this.pixels(this.reference);
    const actual = await this.pixels(this.actual);
    return new PixelStatistics(reference, actual).measure();
  }

  private async metadata(path: string): Promise<Metadata> {
    const image = sharp(path);
    return image.metadata();
  }

  private async pixels(path: string): Promise<Buffer> {
    const alpha = sharp(path).ensureAlpha();
    const raw = alpha.raw();
    return raw.toBuffer();
  }
}
