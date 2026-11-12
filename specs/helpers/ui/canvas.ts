export function pixelAt(parent: HTMLElement, x: number, y: number): readonly number[] {
  const canvas = parent.querySelector("canvas") as HTMLCanvasElement;
  return [...(canvas.getContext("2d")?.getImageData(x, y, 1, 1).data ?? [])];
}

export function rgbOf(color: number): readonly number[] {
  return [(color >> 16) & 0xff, (color >> 8) & 0xff, color & 0xff];
}

export function isNear(pixel: readonly number[], color: number, tolerance = 40): boolean {
  return rgbOf(color).every(
    (channel, index) => Math.abs(channel - (pixel[index] ?? -999)) <= tolerance,
  );
}
