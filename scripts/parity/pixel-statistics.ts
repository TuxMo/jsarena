export interface PixelResult {
  readonly pixels: number;
  readonly differentPixels: number;
  readonly maximumChannelDelta: number;
}

export class PixelStatistics {
  constructor(
    private readonly reference: Buffer,
    private readonly actual: Buffer,
  ) {}

  measure(): PixelResult {
    const measurement = new PixelMeasurement();
    for (let offset = 0; offset < this.reference.length; offset += 4) {
      measurement.include(this.pixelDelta(offset));
    }
    return measurement.result(this.reference.length / 4);
  }

  private pixelDelta(offset: number): number {
    const channels = [0, 1, 2, 3];
    return Math.max(...channels.map((channel) => this.delta(offset + channel)));
  }

  private delta(offset: number): number {
    return Math.abs(this.reference.readUInt8(offset) - this.actual.readUInt8(offset));
  }
}

class PixelMeasurement {
  constructor(
    private differentPixels = 0,
    private maximumChannelDelta = 0,
  ) {}

  include(delta: number): void {
    this.differentPixels += Number(delta > 0);
    this.maximumChannelDelta = Math.max(this.maximumChannelDelta, delta);
  }

  result(pixels: number): PixelResult {
    return {
      pixels,
      differentPixels: this.differentPixels,
      maximumChannelDelta: this.maximumChannelDelta,
    };
  }
}
