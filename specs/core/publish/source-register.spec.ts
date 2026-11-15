import { DuplicateSource, NoChange } from "@src/core/publish/refusals";
import { SourceHash } from "@src/core/publish/source-hash";
import { SourceRegister } from "@src/core/publish/source-register";
import fc from "fast-check";
import { describe, expect, it } from "vitest";

const register = new SourceRegister("me");
const hash = new SourceHash("h1");

describe("SourceRegister.decide", () => {
  it("creates a first publish nobody holds", () => {
    expect(() => register.decide(hash, undefined, undefined)).not.toThrow();
  });

  it("creates when the holder is the same owner", () => {
    expect(() => register.decide(hash, "me", undefined)).not.toThrow();
  });

  it("rejects as duplicate when another owner holds the hash", () => {
    expect(() => register.decide(hash, "other", undefined)).toThrow(DuplicateSource);
  });

  it("rejects as no-change when the hash equals the latest revision hash", () => {
    expect(() => register.decide(hash, "me", new SourceHash("h1"))).toThrow(NoChange);
  });

  it("checks no-change before duplicate", () => {
    expect(() => register.decide(hash, "other", new SourceHash("h1"))).toThrow(NoChange);
  });

  it("creates when the hash differs from the latest revision hash", () => {
    expect(() => register.decide(hash, "me", new SourceHash("h0"))).not.toThrow();
  });
});

const hashes = fc.stringMatching(/^[a-f0-9]{4}$/).map((text) => new SourceHash(text));
const owners = fc.stringMatching(/^[a-z]{1,6}$/);
describe("SourceRegister.decide properties", () => {
  it("never rejects as duplicate a hash that nobody else holds", () => {
    fc.assert(
      fc.property(owners, hashes, fc.option(hashes, { nil: undefined }), (owner, hash, latest) => {
        const own = new SourceRegister(owner);
        expect(() => own.decide(hash, undefined, latest)).not.toThrow(DuplicateSource);
        expect(() => own.decide(hash, owner, latest)).not.toThrow(DuplicateSource);
      }),
    );
  });
  it("rejects as duplicate a different hash held by a different owner", () => {
    fc.assert(
      fc.property(owners, owners, hashes, hashes, (owner, holder, hash, latest) => {
        fc.pre(owner !== holder && !hash.equals(latest));
        expect(() => new SourceRegister(owner).decide(hash, holder, latest)).toThrow(
          DuplicateSource,
        );
      }),
    );
  });
  it("rejects as no-change whatever the holder when the hash equals the latest", () => {
    fc.assert(
      fc.property(owners, fc.option(owners, { nil: undefined }), hashes, (owner, holder, hash) => {
        expect(() => new SourceRegister(owner).decide(hash, holder, hash)).toThrow(NoChange);
      }),
    );
  });
});
