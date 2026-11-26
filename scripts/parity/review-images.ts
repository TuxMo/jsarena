import type { Sharp } from "sharp";
import sharp from "sharp";

export class ReviewImages {
  constructor(
    private readonly reference: string,
    private readonly actual: string,
  ) {}

  async write(folder: string): Promise<void> {
    const reference = sharp(this.reference);
    const metadata = await reference.metadata();
    await this.sideBySide(folder, metadata.width, metadata.height);
    await this.overlay(folder);
    await this.difference(folder);
  }

  private async sideBySide(folder: string, width: number, height: number): Promise<void> {
    const canvas = sharp({
      create: { width: width * 2, height, channels: 4, background: "#000000" },
    });
    const images = [{ input: this.reference }, { input: this.actual, left: width, top: 0 }];
    const composed = canvas.composite(images);
    const png = composed.png();
    await png.toFile(`${folder}/side-by-side.png`);
  }

  private async overlay(folder: string): Promise<void> {
    const actual = await this.translucentActual();
    const reference = sharp(this.reference);
    const composed = reference.composite([{ input: actual, blend: "over" }]);
    await this.writePng(composed, `${folder}/overlay.png`);
  }

  private async difference(folder: string): Promise<void> {
    const reference = sharp(this.reference);
    const composed = reference.composite([{ input: this.actual, blend: "difference" }]);
    await this.writePng(composed, `${folder}/diff.png`);
  }

  private async translucentActual(): Promise<Buffer> {
    const alpha = sharp(this.actual).ensureAlpha(0.5);
    return alpha.toBuffer();
  }

  private async writePng(image: Sharp, path: string): Promise<void> {
    const png = image.png();
    await png.toFile(path);
  }
}
