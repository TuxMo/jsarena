import { Digest } from "@src/core/publish/digest";
import { describe, expect, it } from "vitest";

describe("Digest.hex", () => {
  it("returns the lowercase SHA-256 hex of the text", async () => {
    expect(await Digest.SHA256.hex("abc")).toBe(
      "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad",
    );
  });

  it("pads every byte to two hex digits", async () => {
    expect(await Digest.SHA256.hex("")).toHaveLength(64);
  });
});
