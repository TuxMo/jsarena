import { describe, expect, it } from "vitest";
import { JsonRecord } from "../../../../../scripts/standards/allowlist/document/json-record.ts";

describe("JsonRecord", () => {
  it("reads a text field and a nested record", () => {
    const record = new JsonRecord({ a: "x", b: { c: "y" } }, "root");
    expect(record.text("a")).toBe("x");
    expect(record.record("b").text("c")).toBe("y");
  });
  it("names the path of a field that is not text", () => {
    expect(() => new JsonRecord({ a: 1 }, "root").text("a")).toThrow("root.a must be text");
  });
  it("names the path of a field that is not an object", () => {
    expect(() => new JsonRecord({ a: [] }, "root").record("a")).toThrow("root.a must be an object");
  });
  it("rejects a value that is not an object", () => {
    expect(() => new JsonRecord(null, "root").text("a")).toThrow("root must be an object");
  });
});
describe("JsonRecord exactly", () => {
  it("accepts exactly the expected keys", () => {
    expect(new JsonRecord({ a: "x" }, "root").exactly(["a"]).text("a")).toBe("x");
  });
  it("rejects a missing or an extra key", () => {
    expect(() => new JsonRecord({}, "root").exactly(["a"])).toThrow("root must hold exactly a");
    expect(() => new JsonRecord({ a: "", b: "" }, "root").exactly(["a"])).toThrow(
      "root must hold exactly a",
    );
  });
});
