import { FailureLog } from "@src/server/logging/failure-log";
import { ServerLogger } from "@src/server/logging/logger";
import { describe, expect, it } from "vitest";

const idsOf = (requestId: string) => ({ newId: () => requestId });
function collectingSink() {
  const lines: string[] = [];
  return { lines, sink: (line: string) => lines.push(line) };
}
describe("FailureLog.record", () => {
  it("writes one error entry with request id, route pattern, status, and error class", () => {
    const { lines, sink } = collectingSink();
    const failure = { route: "/api/versions/:id", status: 500, error: new RangeError("boom") };
    new FailureLog(ServerLogger.writingTo(sink).logger(), idsOf("req-7")).record(failure);
    expect(lines).toHaveLength(1);
    expect(JSON.parse(lines[0] ?? "")).toMatchObject({
      requestId: "req-7",
      route: "/api/versions/:id",
      status: 500,
      errorClass: "RangeError",
    });
  });
  it("records the error stack within the same entry", () => {
    const { lines, sink } = collectingSink();
    const failure = { route: "/api/x", status: 500, error: new TypeError("bad") };
    new FailureLog(ServerLogger.writingTo(sink).logger(), idsOf("r")).record(failure);
    expect(JSON.parse(lines[0] ?? "").err.stack).toContain("TypeError");
  });
});
