import { ByteSize } from "@src/core/limits/byte-size";
import { describe, expect, it } from "vitest";

describe("ByteSize", () => {
  it("counts kibibytes and mebibytes in bytes", () => {
    expect([ByteSize.kibibytes(4).bytes(), ByteSize.mebibytes(1).bytes()]).toEqual([
      4_096, 1_048_576,
    ]);
  });
  it("expresses a size in kibibytes and mebibytes", () => {
    expect([ByteSize.kibibytes(32).inKibibytes(), ByteSize.mebibytes(16).inMebibytes()]).toEqual([
      32, 16,
    ]);
  });
  it("counts one byte per ASCII character", () => {
    expect(ByteSize.ofText("decide").bytes()).toBe(6);
  });
  it("counts multi-byte characters by their UTF-8 encoding", () => {
    expect(ByteSize.ofText("é👻").bytes()).toBe(6);
  });
  it("is zero for empty text", () => {
    expect(ByteSize.ofText("").bytes()).toBe(0);
  });
  it("measures UTF-8 bytes of text rather than characters", () => {
    expect(ByteSize.ofText("é€").bytes()).toBe(5);
  });
  it("is within a limit that equals or exceeds it", () => {
    const four = ByteSize.bytes(4);
    expect([four.isWithin(ByteSize.bytes(4)), four.isWithin(ByteSize.bytes(3))]).toEqual([
      true,
      false,
    ]);
  });
});
