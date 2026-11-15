import { ServerLogger } from "@src/server/logging/logger";
import { describe, expect, it } from "vitest";

function collectingSink() {
  const lines: string[] = [];
  return { lines, sink: (line: string) => lines.push(line) };
}

describe("ServerLogger in local workerd", () => {
  it("delivers one JSON entry per log call to the single sink", () => {
    const { lines, sink } = collectingSink();
    ServerLogger.writingTo(sink).logger().info({ requestId: "r-1" }, "request failed");
    expect(lines).toHaveLength(1);
    expect(JSON.parse(lines[0] ?? "")).toMatchObject({ requestId: "r-1", msg: "request failed" });
  });

  it("delivers error class and stack through the sink", () => {
    const { lines, sink } = collectingSink();
    ServerLogger.writingTo(sink)
      .logger()
      .error({ err: new RangeError("boom") }, "unexpected");
    const entry = JSON.parse(lines[0] ?? "");
    expect(entry.err).toMatchObject({ type: "RangeError", msg: "boom" });
    expect(entry.err.stack).toContain("RangeError");
  });

  it("redacts sensitive values at every level while keeping field names", () => {
    const { lines, sink } = collectingSink();
    ServerLogger.writingTo(sink)
      .logger()
      .info({ headers: { cookie: "session=abc" }, strategy: { source: "return 1" } }, "seen");
    const entry = JSON.parse(lines[0] ?? "");
    expect(entry.headers).toEqual({ cookie: "[Redacted]" });
    expect(entry.strategy).toEqual({ source: "[Redacted]" });
  });

  it("swallows a sink that throws so the caller continues", () => {
    const throwingSink = () => {
      throw new Error("sink down");
    };
    expect(() =>
      ServerLogger.writingTo(throwingSink).logger().error({ status: 500 }, "failed"),
    ).not.toThrow();
  });

  it("swallows an entry that cannot be serialized", () => {
    const { lines, sink } = collectingSink();
    const circular: Record<string, unknown> = {};
    circular.self = circular;
    expect(() => ServerLogger.writingTo(sink).logger().info({ circular }, "loop")).not.toThrow();
    expect(lines).toHaveLength(0);
  });

  it("reaches the process output of the Worker when no sink is given", () => {
    const written: string[] = [];
    const original = process.stdout.write;
    process.stdout.write = ((chunk: string) => written.push(String(chunk))) as never;
    ServerLogger.toWorkerOutput().logger().warn({ route: "/api/health" }, "slow");
    process.stdout.write = original;
    expect(written.join("")).toContain('"route":"/api/health"');
  });
});
