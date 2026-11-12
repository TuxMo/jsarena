import type { Coordinates } from "../contracts/state";
import { SVG_SIZE } from "./catalog";

export const WHITE = "#ffffff";

export function svgDocument(content: string): string {
  const size = SVG_SIZE;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">${content}</svg>`;
}

export function path(data: string, attributes: string): string {
  return `<path d="${data}" ${attributes}/>`;
}

export function circle(center: Coordinates, radius: number, fill: string): string {
  return `<circle cx="${center.x}" cy="${center.y}" r="${radius}" fill="${fill}"/>`;
}

export function stroke(color: string, width: number): string {
  return `fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"`;
}

export function filled(fill: string, outline: string, width: number): string {
  return `fill="${fill}" stroke="${outline}" stroke-width="${width}" stroke-linejoin="round"`;
}
