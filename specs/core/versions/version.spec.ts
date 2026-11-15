import { UploadStatus } from "@src/core/versions/upload-status";
import { type StrategyVersion, Version } from "@src/core/versions/version";
import fc from "fast-check";
import { describe, expect, it } from "vitest";

function version(overrides: Partial<StrategyVersion>): Version {
  return new Version({
    id: "a",
    language: "javascript",
    source: "return 1;",
    metadata: {},
    contentHash: "aa",
    savedAt: 100,
    ...overrides,
  });
}

describe("Version ordering", () => {
  it("orders by stamp before identifier", () => {
    const newer = version({ id: "a", savedAt: 200 });
    const older = version({ id: "z", savedAt: 100 });
    expect(newer.compareTo(older)).toBeLessThan(0);
  });

  it("breaks a full stamp tie by greater identifier first", () => {
    const high = version({ id: "b" });
    const low = version({ id: "a" });
    expect(high.compareTo(low)).toBeLessThan(0);
    expect(low.compareTo(high)).toBeGreaterThan(0);
  });

  it("treats the same version as equal", () => {
    expect(version({}).compareTo(version({}))).toBe(0);
  });
});

const STORED = version({ id: "v1" });

describe("Version.uploadStatus", () => {
  it("creates when nothing is stored under the identifier", () => {
    expect(STORED.uploadStatus(undefined)).toBe(UploadStatus.CREATED.name);
  });

  it("reports unchanged when the stored version has identical content", () => {
    expect(version({ id: "v1" }).uploadStatus(STORED)).toBe(UploadStatus.UNCHANGED.name);
  });

  it("reports a conflict when the content hash differs", () => {
    expect(version({ id: "v1", contentHash: "bb" }).uploadStatus(STORED)).toBe(
      UploadStatus.CONFLICT.name,
    );
  });

  it("reports a conflict when the saved time differs", () => {
    expect(version({ id: "v1", savedAt: 101 }).uploadStatus(STORED)).toBe(
      UploadStatus.CONFLICT.name,
    );
  });
});
describe("Version.uploadStatus properties", () => {
  const content = fc.record({
    id: fc.string({ minLength: 1, maxLength: 8 }),
    source: fc.string({ maxLength: 40 }),
    contentHash: fc.string({ minLength: 1, maxLength: 8 }),
    savedAt: fc.integer({ min: 0, max: 1_000_000 }),
  });

  it("stores a version with a new identifier and leaves identical content unchanged", () => {
    fc.assert(
      fc.property(content, (fields) => {
        expect(version(fields).uploadStatus(undefined)).toBe(UploadStatus.CREATED.name);
        expect(version(fields).uploadStatus(version(fields))).toBe(UploadStatus.UNCHANGED.name);
      }),
    );
  });

  it("rejects different content under the same identifier as a conflict", () => {
    fc.assert(
      fc.property(content, content, (stored, other) => {
        fc.pre(stored.source !== other.source);
        const upload = version({ ...stored, source: other.source });
        expect(upload.uploadStatus(version(stored))).toBe(UploadStatus.CONFLICT.name);
      }),
    );
  });

  it("rejects a different stamp under the same identifier as a conflict", () => {
    fc.assert(
      fc.property(content, fc.integer({ min: 1, max: 1000 }), (stored, shift) => {
        const upload = version({ ...stored, savedAt: stored.savedAt + shift });
        expect(upload.uploadStatus(version(stored))).toBe(UploadStatus.CONFLICT.name);
      }),
    );
  });
});
