import { SchemaRecordShape } from "@src/core/storage/shapes/schema-record";
import { describe, expect, it } from "vitest";

describe("SchemaRecordShape", () => {
  const shape = new SchemaRecordShape(3);
  it("accepts a plain object carrying the expected schema version", () => {
    expect(shape.parse({ schemaVersion: 3, extra: 1 }).isAccepted()).toBe(true);
  });
  it.each([
    ["another schema version", { schemaVersion: 2 }],
    ["no schema version", { a: 1 }],
    ["null", null],
    ["an array", []],
  ])("rejects %s", (_description, value) => {
    void _description;
    expect(shape.parse(value).isAccepted()).toBe(false);
  });
});
