import { BodyLimit } from "@src/core/limits/body-limit";
import { ByteSize } from "@src/core/limits/byte-size";
import { BodyCeiling, PayloadTooLargeError } from "@src/server/security/body-ceiling";
import { describe, expect, it } from "vitest";

const URL_ = "https://jsarena.test/api/x";
const CEILING = 16;

function post(body: BodyInit | null, headers: Record<string, string> = {}) {
  return new Request(URL_, { method: "POST", body, headers });
}

function streamOf(...chunks: string[]) {
  const encoder = new TextEncoder();
  return new ReadableStream<Uint8Array>({
    start(controller) {
      for (const chunk of chunks) {
        controller.enqueue(encoder.encode(chunk));
      }
      controller.close();
    },
  });
}

describe("BodyCeiling.read", () => {
  it("returns the text of a body at the ceiling", async () => {
    const body = "a".repeat(CEILING);
    expect(await new BodyCeiling(ByteSize.bytes(CEILING)).read(post(body))).toBe(body);
  });

  it("returns an empty string when there is no body", async () => {
    expect(await new BodyCeiling(ByteSize.bytes(CEILING)).read(new Request(URL_))).toBe("");
  });

  it("rejects a body one byte over the ceiling", async () => {
    const body = "a".repeat(CEILING + 1);
    await expect(new BodyCeiling(ByteSize.bytes(CEILING)).read(post(body))).rejects.toBeInstanceOf(
      PayloadTooLargeError,
    );
  });

  it("rejects from Content-Length without reading the stream", async () => {
    let pulled = false;
    const body = new ReadableStream<Uint8Array>({
      pull() {
        pulled = true;
      },
    });

    const request = new Request(URL_, {
      method: "POST",
      body,
      headers: { "Content-Length": String(CEILING + 1) },
      duplex: "half",
    } as RequestInit);
    await new Promise((resolve) => setTimeout(resolve, 0));
    pulled = false;
    await expect(new BodyCeiling(ByteSize.bytes(CEILING)).read(request)).rejects.toBeInstanceOf(
      PayloadTooLargeError,
    );
    expect(pulled).toBe(false);
  });

  it("rejects a streamed body that exceeds the ceiling despite a small Content-Length", async () => {
    const request = new Request(URL_, {
      method: "POST",
      body: streamOf("a".repeat(10), "b".repeat(10)),
      headers: { "Content-Length": "5" },
      duplex: "half",
    } as RequestInit);
    await expect(new BodyCeiling(ByteSize.bytes(CEILING)).read(request)).rejects.toBeInstanceOf(
      PayloadTooLargeError,
    );
  });

  it("stops reading once the ceiling is passed", async () => {
    let pulls = 0;
    const encoder = new TextEncoder();
    const body = new ReadableStream<Uint8Array>({
      pull(controller) {
        pulls += 1;
        controller.enqueue(encoder.encode("a".repeat(CEILING + 1)));
      },
    });
    const request = new Request(URL_, { method: "POST", body, duplex: "half" } as RequestInit);
    await expect(new BodyCeiling(ByteSize.bytes(CEILING)).read(request)).rejects.toBeInstanceOf(
      PayloadTooLargeError,
    );
    expect(pulls).toBeLessThanOrEqual(2);
  });

  it("counts bytes rather than characters", async () => {
    const body = "é".repeat(CEILING / 2 + 1);
    await expect(new BodyCeiling(ByteSize.bytes(CEILING)).read(post(body))).rejects.toBeInstanceOf(
      PayloadTooLargeError,
    );
  });

  it("joins multi-byte characters split across chunks", async () => {
    const bytes = new TextEncoder().encode("é");
    const body = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(bytes.slice(0, 1));
        controller.enqueue(bytes.slice(1));
        controller.close();
      },
    });
    const request = new Request(URL_, { method: "POST", body, duplex: "half" } as RequestInit);
    expect(await new BodyCeiling(ByteSize.bytes(CEILING)).read(request)).toBe("é");
  });

  it("ignores a malformed Content-Length and still counts the stream", async () => {
    const request = post("a".repeat(CEILING + 1), { "Content-Length": "abc" });
    await expect(new BodyCeiling(ByteSize.bytes(CEILING)).read(request)).rejects.toBeInstanceOf(
      PayloadTooLargeError,
    );
  });

  it("accepts the largest published ceiling at its exact size", async () => {
    const body = "a".repeat(BodyLimit.STRATEGY_UPLOAD.size().bytes());
    const result = await new BodyCeiling(BodyLimit.STRATEGY_UPLOAD.size()).read(post(body));
    expect(result).toHaveLength(BodyLimit.STRATEGY_UPLOAD.size().bytes());
  });
});
describe("BodyCeiling.assertDeclared", () => {
  it("lets a request declaring no more than the ceiling through", () => {
    const request = post("a", { "Content-Length": String(CEILING) });
    expect(() => new BodyCeiling(ByteSize.bytes(CEILING)).assertDeclared(request)).not.toThrow();
  });
  it("refuses a request declaring more than the ceiling", () => {
    const request = post("a", { "Content-Length": String(CEILING + 1) });
    expect(() => new BodyCeiling(ByteSize.bytes(CEILING)).assertDeclared(request)).toThrow(
      PayloadTooLargeError,
    );
  });
});
