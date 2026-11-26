import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { EvidenceReport } from "../../../scripts/parity/evidence-report.ts";

let directory: string;
const EVIDENCE = {
  reference: "reference.png",
  actual: "actual.png",
  overlay: "overlay.png",
  difference: "diff.png",
  sideBySide: "side-by-side.png",
  viewport: { width: 390, height: 844 },
  referenceDimensions: { width: 390, height: 844 },
  actualDimensions: { width: 390, height: 844 },
  fixture: "signed-out",
  deviceScale: 1,
  browserVersion: "Chrome 130",
  commit: "abc123",
  fontsReady: true,
  overflow: { documentWidth: 390, viewportWidth: 390 },
  regions: {},
  colorDifference: "absolute-srgb-channel",
  pixels: { pixels: 10, differentPixels: 4, maximumChannelDelta: 20 },
  captureTimeSource: "playwright-test",
  approval: "pending-owner-review",
};

afterEach(() => {
  rmSync(directory, { recursive: true, force: true });
});

describe("EvidenceReport", () => {
  it("records a mismatch and every required evidence field", () => {
    directory = mkdtempSync(join(tmpdir(), "jsarena-report-"));
    new EvidenceReport(EVIDENCE).write(directory);
    const report = JSON.parse(readFileSync(join(directory, "report.json"), "utf8"));
    expect(report.status).toBe("mismatch");
    expect(report).toMatchObject({ reference: "reference.png", fontsReady: true });
  });

  it("records an exact rendering as a match", () => {
    directory = mkdtempSync(join(tmpdir(), "jsarena-report-"));
    const pixels = { pixels: 10, differentPixels: 0, maximumChannelDelta: 0 };
    const report = new EvidenceReport({ ...EVIDENCE, pixels }).document();
    expect(report).toMatchObject({ status: "match", pixels });
  });
});
