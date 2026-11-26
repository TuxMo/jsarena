import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import sharp from "sharp";
import { afterEach, describe, expect, it } from "vitest";
import { ImageComparison } from "../../../scripts/parity/image-comparison.ts";

let directory: string;

afterEach(() => {
  rmSync(directory, { recursive: true, force: true });
  directory = "";
});

async function image(name: string, color: string, width = 2): Promise<string> {
  directory ||= mkdtempSync(join(tmpdir(), "jsarena-comparison-"));
  const path = join(directory, name);
  await sharp({ create: { width, height: 2, channels: 3, background: color } })
    .png()
    .toFile(path);
  return path;
}

describe("ImageComparison", () => {
  it("writes every review artifact and reports identical pixels", async () => {
    const reference = await image("reference.png", "#112233");
    const actual = await image("actual.png", "#112233");
    const result = await new ImageComparison(reference, actual).write(join(directory, "report"));
    expect(result).toEqual({ pixels: 4, differentPixels: 0, maximumChannelDelta: 0 });
    expect(["actual.png", "side-by-side.png", "overlay.png", "diff.png"].every(exists)).toBe(true);
  });

  it("measures visible pixel differences without hiding them", async () => {
    const reference = await image("reference.png", "#000000");
    const actual = await image("actual.png", "#0000ff");
    const result = await new ImageComparison(reference, actual).write(join(directory, "report"));
    expect(result).toEqual({ pixels: 4, differentPixels: 4, maximumChannelDelta: 255 });
  });

  it("refuses captures whose dimensions differ", async () => {
    const reference = await image("reference.png", "#000000");
    const actual = await image("actual.png", "#000000", 3);
    await expect(
      new ImageComparison(reference, actual).write(join(directory, "report")),
    ).rejects.toThrow("Reference and actual dimensions differ");
  });
});

function exists(name: string): boolean {
  const path = join(directory, "report", name);
  if (!existsSync(path)) {
    return false;
  }
  return readFileSync(path).length > 0;
}
