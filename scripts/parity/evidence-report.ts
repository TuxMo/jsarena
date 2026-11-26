import { writeFileSync } from "node:fs";
import { join } from "node:path";
import type { PixelResult } from "./pixel-statistics.ts";

interface Dimensions {
  readonly width: number;
  readonly height: number;
}

interface OverflowMeasurement {
  readonly documentWidth: number;
  readonly viewportWidth: number;
}

export interface Evidence {
  readonly reference: string;
  readonly actual: string;
  readonly overlay: string;
  readonly difference: string;
  readonly sideBySide: string;
  readonly viewport: Dimensions;
  readonly referenceDimensions: Dimensions;
  readonly actualDimensions: Dimensions;
  readonly fixture: string;
  readonly deviceScale: number;
  readonly browserVersion: string;
  readonly commit: string;
  readonly fontsReady: boolean;
  readonly overflow: OverflowMeasurement;
  readonly regions: Readonly<Record<string, unknown>>;
  readonly colorDifference: string;
  readonly pixels: PixelResult;
  readonly captureTimeSource: string;
  readonly approval: string;
}

export class EvidenceReport {
  constructor(private readonly evidence: Evidence) {}

  write(folder: string): void {
    const text = JSON.stringify(this.document(), undefined, 2);
    writeFileSync(join(folder, "report.json"), `${text}\n`);
  }

  document(): Evidence & { readonly status: string } {
    return { status: this.status(), ...this.evidence };
  }

  private status(): string {
    const pixels = this.evidence.pixels;
    if (pixels.differentPixels === 0) {
      return "match";
    }
    return "mismatch";
  }
}
