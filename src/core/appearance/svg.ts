import type { Coordinates } from "../contracts/state";
export class SvgPaint {
  constructor(private readonly attributes: string) {}
  static stroked(color: string, width: number): SvgPaint {
    return new SvgPaint(
      `fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"`,
    );
  }
  static filled(fill: string, outline: string, width: number): SvgPaint {
    return new SvgPaint(
      `fill="${fill}" stroke="${outline}" stroke-width="${width}" stroke-linejoin="round"`,
    );
  }
  static translucentFill(fill: string, opacity: number): SvgPaint {
    return new SvgPaint(`fill="${fill}" opacity="${opacity}"`);
  }
  static translucentStroke(color: string, width: number, opacity: number): SvgPaint {
    return new SvgPaint(
      `fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" opacity="${opacity}"`,
    );
  }
  text(): string {
    return this.attributes;
  }
}
export type RectangleFrame = {
  readonly origin: Coordinates;
  readonly width: number;
  readonly height: number;
  readonly corner: number;
};
export class SvgMarkup {
  private static readonly SIZE = 64;
  constructor(private readonly markup: string) {}
  static document(content: SvgMarkup): SvgMarkup {
    const size = SvgMarkup.SIZE;
    const frame = `width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"`;
    return new SvgMarkup(
      `<svg xmlns="http://www.w3.org/2000/svg" ${frame}>${content.text()}</svg>`,
    );
  }
  static sequence(parts: readonly SvgMarkup[]): SvgMarkup {
    const texts = parts.map((part) => part.text());
    return new SvgMarkup(texts.join(""));
  }
  static path(data: string, paint: SvgPaint): SvgMarkup {
    return new SvgMarkup(`<path d="${data}" ${paint.text()}/>`);
  }
  static circle(center: Coordinates, radius: number, fill: string): SvgMarkup {
    return new SvgMarkup(
      `<circle cx="${center.x}" cy="${center.y}" r="${radius}" fill="${fill}"/>`,
    );
  }
  static ellipse(center: Coordinates, radii: Coordinates, fill: string): SvgMarkup {
    const position = `cx="${center.x}" cy="${center.y}" rx="${radii.x}" ry="${radii.y}"`;
    return new SvgMarkup(`<ellipse ${position} fill="${fill}"/>`);
  }
  static translucentEllipse(center: Coordinates, radii: Coordinates, paint: string): SvgMarkup {
    const position = `cx="${center.x}" cy="${center.y}" rx="${radii.x}" ry="${radii.y}"`;
    return new SvgMarkup(`<ellipse ${position} ${paint}/>`);
  }
  static rectangle(frame: RectangleFrame, paint: SvgPaint): SvgMarkup {
    const { origin, width, height, corner } = frame;
    const box = `x="${origin.x}" y="${origin.y}" width="${width}" height="${height}" rx="${corner}"`;
    return new SvgMarkup(`<rect ${box} ${paint.text()}/>`);
  }
  text(): string {
    return this.markup;
  }
}
