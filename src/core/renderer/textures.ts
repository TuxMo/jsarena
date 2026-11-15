import type Phaser from "phaser";
import { BodyLayer } from "../appearance/body-layer";
import type { Appearance } from "../appearance/catalog";
import { type ExpressionName, Expressions } from "../appearance/expression";
import { FaceLayer } from "../appearance/face-layer";
export type Layer = "body" | ExpressionName;
export class AppearanceTextures {
  constructor(private readonly appearance: Appearance) {}
  key(layer: Layer): string {
    const { generatorVersion, seed } = this.appearance;
    return `appearance:${generatorVersion}:${seed}:${layer}`;
  }
  layers(): ReadonlyMap<string, string> {
    const face = new FaceLayer(this.appearance);
    const expressions = Expressions.ALL.names();
    const faces = expressions.map(
      (expression) => [this.key(expression), face.svg(expression)] as const,
    );
    return new Map([[this.key("body"), new BodyLayer(this.appearance).svg()], ...faces]);
  }
}
export class SvgDataUrl {
  constructor(private readonly svg: string) {}
  text(): string {
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(this.svg)}`;
  }
}
export class TextureLoader {
  private static readonly RASTER_SIZE = 128;
  constructor(private readonly textures: Phaser.Textures.TextureManager) {}
  async load(layers: ReadonlyMap<string, string>): Promise<void> {
    const pending = [...layers].map(([key, svg]) => this.add(key, svg));
    await Promise.all(pending);
  }
  private async add(key: string, svg: string): Promise<void> {
    if (!this.textures.exists(key)) {
      this.textures.addCanvas(key, this.rasterize(await this.decode(svg)));
    }
  }
  private async decode(svg: string): Promise<HTMLImageElement> {
    const size = TextureLoader.RASTER_SIZE;
    const image = new Image(size, size);
    image.src = new SvgDataUrl(svg).text();
    await image.decode();
    return image;
  }
  private rasterize(image: HTMLImageElement): HTMLCanvasElement {
    const size = TextureLoader.RASTER_SIZE;
    const canvas = this.blank();
    const context = canvas.getContext("2d");
    context?.drawImage(image, 0, 0, size, size);
    return canvas;
  }
  private blank(): HTMLCanvasElement {
    const canvas = document.createElement("canvas");
    canvas.width = TextureLoader.RASTER_SIZE;
    canvas.height = TextureLoader.RASTER_SIZE;
    return canvas;
  }
}
