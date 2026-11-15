import { LatestProps, ProblemKey } from "@src/core/ui/editor-session";
import { describe, expect, it } from "vitest";

describe("ProblemKey", () => {
  it("writes a problem as stable text", () => {
    expect(new ProblemKey({ line: 2, message: "x" }).text()).toBe('{"line":2,"message":"x"}');
  });

  it("writes no problem as null", () => {
    expect(new ProblemKey(undefined).text()).toBe("null");
  });
});

describe("LatestProps", () => {
  it("reads the newest recorded callbacks when the editor reports a change", () => {
    const seen: string[] = [];
    const first = { onChange: () => undefined, onLimit: () => undefined };
    const holder = {
      current: { label: "a", language: "javascript", value: "", maxBytes: 4, ...first },
    };
    const latest = new LatestProps(holder);
    const settings = latest.settings();
    latest.record({ ...holder.current, onChange: (text) => seen.push(text) });
    settings.onChange("typed");
    expect(seen).toEqual(["typed"]);
  });
});
