import { describe, expect, it } from "vitest";
import { HookCall } from "../../../../../scripts/standards/allowlist/proof/hook-call.ts";
import { NodeKinds } from "../../../../../scripts/standards/syntax/kinds/node-kinds.ts";
import { SourceFile } from "../../../../../scripts/standards/syntax/source-file.ts";

const matches = (text: string) =>
  new SourceFile("a.ts", text)
    .parse()
    .nodes(NodeKinds.CALL)
    .map((call) => new HookCall(call).matches());

describe("HookCall", () => {
  it("matches a call of a use function", () => {
    expect(matches("useState(1);")).toEqual([true]);
  });

  it("matches a qualified hook call", () => {
    expect(matches("React.useEffect(f);")).toEqual([true]);
  });

  it("does not match other calls", () => {
    expect(matches("user(1);\nengine.run();")).toEqual([false, false]);
  });
});
