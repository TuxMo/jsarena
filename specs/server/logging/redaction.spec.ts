import { Redaction } from "@src/server/logging/redaction";
import fc from "fast-check";
import { describe, expect, it } from "vitest";

const redaction = new Redaction();
const REDACTED_PLACEHOLDER = redaction.mark();
const redact = (value: unknown) => redaction.redact(value);
describe("Redaction.redact", () => {
  it.each([
    "cookie",
    "Set-Cookie",
    "authorization",
    "sessionToken",
    "clientSecret",
    "source",
    "googleSubject",
  ])("replaces the value of %s and keeps the field name", (fieldName) => {
    expect(redact({ [fieldName]: "private-value" })).toEqual({ [fieldName]: REDACTED_PLACEHOLDER });
  });

  it("replaces sensitive values at any nesting depth, including inside arrays", () => {
    const entry = { request: { headers: { cookie: "a=b" } }, items: [{ token: "t" }, { fine: 1 }] };
    expect(redact(entry)).toEqual({
      request: { headers: { cookie: REDACTED_PLACEHOLDER } },
      items: [{ token: REDACTED_PLACEHOLDER }, { fine: 1 }],
    });
  });

  it("replaces a sensitive object value as a whole", () => {
    expect(redact({ cookie: { session: "abc" } })).toEqual({ cookie: REDACTED_PLACEHOLDER });
  });

  it("leaves other values unchanged", () => {
    expect(redact({ route: "/api/x", status: 500, nothing: null })).toEqual({
      route: "/api/x",
      status: 500,
      nothing: null,
    });
  });

  it("does not modify the original entry", () => {
    const entry = { token: "keep" };
    redact(entry);
    expect(entry.token).toBe("keep");
  });
});

describe("Redaction.redact properties", () => {
  const SECRET = "SECRET-VALUE";
  const sensitiveName = fc.constantFrom(
    "cookie",
    "Set-Cookie",
    "authorization",
    "sessionToken",
    "clientSecret",
    "source",
    "googleSubject",
  );
  const plainName = fc.constantFrom("route", "status", "name", "count", "items", "request");
  const leaf = fc.oneof(fc.constant("plain"), fc.integer(), fc.boolean(), fc.constant(null));
  const field = fc.oneof(
    fc.tuple(plainName, fc.constant(false)),
    fc.tuple(sensitiveName, fc.constant(true)),
  );
  const { entry } = fc.letrec((tie) => ({
    entry: fc.oneof(
      { depthSize: "small" },
      leaf,
      fc.array(tie("entry"), { maxLength: 3 }),
      fc
        .array(fc.tuple(field, tie("entry")), { maxLength: 4 })
        .map((pairs) =>
          Object.fromEntries(
            pairs.map(([[name, hidden], value]) => [name, hidden ? SECRET : value]),
          ),
        ),
    ),
  }));
  it("replaces every sensitive value and nothing else, keeping every field name", () => {
    fc.assert(
      fc.property(entry, (value) => {
        const original = JSON.stringify(value);
        const expected = original.replaceAll(
          JSON.stringify(SECRET),
          JSON.stringify(REDACTED_PLACEHOLDER),
        );
        expect(JSON.stringify(redact(value))).toBe(expected);
      }),
      { numRuns: 200 },
    );
  });
  it("leaves the original entry untouched and holds no secret in the result", () => {
    fc.assert(
      fc.property(entry, (value) => {
        const before = JSON.stringify(value);
        const redacted = JSON.stringify(redact(value));
        expect(JSON.stringify(value)).toBe(before);
        expect(redacted).not.toContain(SECRET);
      }),
      { numRuns: 200 },
    );
  });
});
