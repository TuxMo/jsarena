import { describe, expect, it } from "vitest";
import { AllowlistDocument } from "../../../../../scripts/standards/allowlist/document/allowlist-document.ts";

const valid = {
  components: { path: "a", name: "b" },
  hooks: { path: "c", name: "d" },
  entryPoints: { path: "e" },
  tables: { path: "f" },
};
const entriesOf = (value: unknown) => new AllowlistDocument(JSON.stringify(value)).entries();
describe("AllowlistDocument", () => {
  it("reads the exact shape", () => {
    expect(entriesOf(valid)).toEqual(valid);
  });
  it("rejects a missing section", () => {
    expect(() => entriesOf({ components: valid.components })).toThrow(
      /allowlist must hold exactly/,
    );
  });
  it("rejects an unknown section", () => {
    expect(() => entriesOf({ ...valid, extra: {} })).toThrow(/allowlist must hold exactly/);
  });
});
describe("AllowlistDocument rejects", () => {
  it("rejects an entry with an unknown key or a non-text value", () => {
    expect(() => entriesOf({ ...valid, entryPoints: { path: "e", more: "x" } })).toThrow(
      /allowlist.entryPoints must hold exactly path/,
    );
    expect(() => entriesOf({ ...valid, tables: { path: "f", more: "x" } })).toThrow(
      /allowlist.tables must hold exactly path/,
    );
    expect(() => entriesOf({ ...valid, hooks: { path: "c", name: 1 } })).toThrow(
      "allowlist.hooks.name must be text",
    );
  });
  it("rejects a pattern that is not a valid regular expression", () => {
    expect(() => entriesOf({ ...valid, components: { path: "(", name: "b" } })).toThrow(
      "allowlist.components.path is not a valid pattern",
    );
  });
  it("rejects text that is not JSON", () => {
    expect(() => new AllowlistDocument("{").entries()).toThrow();
  });
});
