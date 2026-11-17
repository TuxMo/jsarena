import { DraftFields, ProgressFields, VersionFields } from "@src/core/responses/sync";
import { ExecutionLimits } from "@src/core/sandbox/limits";
import { ExactShape } from "@src/core/shape/exact";
import { IdentifierShape } from "@src/core/shape/text";
import { DraftSchema } from "@src/core/storage/draft";
import { DraftKey, DraftKeyShape } from "@src/core/versions/draft-key";
import { ProgressKey, ProgressKeyShape } from "@src/core/versions/progress-key";
import { CursorQueryShape } from "@src/server/sync/shapes";
import { describe, expect, it } from "vitest";

const versionBody = new ExactShape(new VersionFields().fields());
const draftBody = new ExactShape(new DraftFields().fields());
const progressBody = new ExactShape(new ProgressFields().fields());
const HASH = "a".repeat(64);
const validVersion = {
  language: "javascript",
  source: "x",
  metadata: {},
  contentHash: HASH,
  savedAt: 5,
};
const validDraft = {
  schemaVersion: DraftSchema.CURRENT.version(),
  versionIds: ["a"],
  forkSource: null,
};
const validProgress = {
  schemaVersion: 3,
  payload: { completed: { js: [] } },
  savedAt: 5,
  contentHash: HASH,
};

describe("versionIdentifier", () => {
  it("accepts url-safe identifiers and rejects spaces, slashes, and empty text", () => {
    expect(new IdentifierShape().parse("abc-1_2.3").isAccepted()).toBe(true);
    expect(new IdentifierShape().parse("a b").isAccepted()).toBe(false);
    expect(new IdentifierShape().parse("a/b").isAccepted()).toBe(false);
    expect(new IdentifierShape().parse("").isAccepted()).toBe(false);
  });
});

describe("draftKeyShape and progressKeyShape", () => {
  it("accept the keys the browser Local_Store builds", () => {
    expect(
      new DraftKeyShape().parse(DraftKey.learn("lesson-1", "javascript").value()).isAccepted(),
    ).toBe(true);
    expect(new DraftKeyShape().parse(DraftKey.battle("draft-1").value()).isAccepted()).toBe(true);
    expect(
      new ProgressKeyShape()
        .parse(ProgressKey.of({ id: "lesson-1", version: 3 }).value())
        .isAccepted(),
    ).toBe(true);
  });

  it("reject keys of another kind and keys with extra segments", () => {
    expect(new DraftKeyShape().parse("progress:lesson@1").isAccepted()).toBe(false);
    expect(new DraftKeyShape().parse("battle:a:b").isAccepted()).toBe(false);
    expect(new ProgressKeyShape().parse(DraftKey.battle("draft-1").value()).isAccepted()).toBe(
      false,
    );
  });
});

describe("versionBody", () => {
  it("accepts a complete version", () => {
    expect(versionBody.parse(validVersion).isAccepted()).toBe(true);
  });

  it("rejects a missing key, an unknown key, a bad hash, and a fractional saved time", () => {
    const { savedAt: _omitted, ...missing } = validVersion;
    void _omitted;
    expect(versionBody.parse(missing).isAccepted()).toBe(false);
    expect(versionBody.parse({ ...validVersion, extra: 1 }).isAccepted()).toBe(false);
    expect(versionBody.parse({ ...validVersion, contentHash: "zz" }).isAccepted()).toBe(false);
    expect(versionBody.parse({ ...validVersion, savedAt: 1.5 }).isAccepted()).toBe(false);
  });

  it("rejects a source over 32 KiB as too large", () => {
    const source = "a".repeat(ExecutionLimits.DEFAULT.values().sourceBytes + 1);
    expect(versionBody.parse({ ...validVersion, source }).code().name).toBe("payload.too-large");
  });

  it("accepts a source of exactly 32 KiB", () => {
    const source = "a".repeat(ExecutionLimits.DEFAULT.values().sourceBytes);
    expect(versionBody.parse({ ...validVersion, source }).isAccepted()).toBe(true);
  });

  it("rejects metadata that is not an object or is too large", () => {
    expect(versionBody.parse({ ...validVersion, metadata: [] }).isAccepted()).toBe(false);
    const metadata = { note: "a".repeat(5000) };
    expect(versionBody.parse({ ...validVersion, metadata }).code().name).toBe("payload.too-large");
  });
});

describe("draftBody", () => {
  it("accepts a draft with and without a fork source", () => {
    const forkSource = { itemId: "item-1", revision: 2 };
    expect(draftBody.parse(validDraft).isAccepted()).toBe(true);
    expect(draftBody.parse({ ...validDraft, forkSource }).isAccepted()).toBe(true);
  });

  it("rejects an unsupported schema version and a malformed fork source", () => {
    expect(
      draftBody
        .parse({ ...validDraft, schemaVersion: DraftSchema.CURRENT.version() + 1 })
        .isAccepted(),
    ).toBe(false);
    expect(
      draftBody.parse({ ...validDraft, forkSource: { itemId: "x", revision: 0 } }).isAccepted(),
    ).toBe(false);
  });

  it("rejects more than eleven version identifiers as too large", () => {
    const versionIds = Array.from({ length: 12 }, (_, index) => `v${index}`);
    expect(draftBody.parse({ ...validDraft, versionIds }).code().name).toBe("payload.too-large");
  });
});

describe("progressBody", () => {
  it("accepts a progress entry", () => {
    expect(progressBody.parse(validProgress).isAccepted()).toBe(true);
  });

  it("rejects an unsupported schema version and a payload that is not an object", () => {
    expect(progressBody.parse({ ...validProgress, schemaVersion: 1 }).isAccepted()).toBe(false);
    expect(progressBody.parse({ ...validProgress, payload: "text" }).isAccepted()).toBe(false);
  });
});

describe("cursorQuery", () => {
  const shape = new CursorQueryShape(new DraftKeyShape());

  it("accepts no cursor and a valid cursor", () => {
    expect(shape.parse({}).value()).toEqual({ cursor: undefined });
    expect(shape.parse({ cursor: "battle:a" }).value()).toEqual({ cursor: "battle:a" });
  });

  it("rejects an invalid cursor and unknown parameters", () => {
    expect(shape.parse({ cursor: "nope" }).isAccepted()).toBe(false);
    expect(shape.parse({ other: "1" }).isAccepted()).toBe(false);
  });
});
