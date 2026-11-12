import type Phaser from "phaser";
import { bodySvg } from "../appearance/body-layer";
import { type Appearance, EXPRESSIONS, type Expression } from "../appearance/catalog";
import { faceSvg } from "../appearance/face-layer";

export type Layer = "body" | Expression;

const RASTER_SIZE = 128;

export function textureKey(appearance: Appearance, layer: Layer): string {
  return `appearance:${appearance.generatorVersion}:${appearance.seed}:${layer}`;
}

export function svgDataUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export function appearanceLayers(appearance: Appearance): ReadonlyMap<string, string> {
  const faces = EXPRESSIONS.map(
    (expression) => [textureKey(appearance, expression), faceSvg(appearance, expression)] as const,
  );
  return new Map([[textureKey(appearance, "body"), bodySvg(appearance)], ...faces]);
}

export async function loadTexture(
  textures: Phaser.Textures.TextureManager,
  key: string,
  svg: string,
): Promise<void> {
  if (!textures.exists(key)) {
    textures.addCanvas(key, rasterize(await decodeSvg(svg)));
  }
}

async function decodeSvg(svg: string): Promise<HTMLImageElement> {
  const image = new Image(RASTER_SIZE, RASTER_SIZE);
  image.src = svgDataUrl(svg);
  await image.decode();
  return image;
}

function rasterize(image: HTMLImageElement): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = RASTER_SIZE;
  canvas.height = RASTER_SIZE;
  canvas.getContext("2d")?.drawImage(image, 0, 0, RASTER_SIZE, RASTER_SIZE);
  return canvas;
}
