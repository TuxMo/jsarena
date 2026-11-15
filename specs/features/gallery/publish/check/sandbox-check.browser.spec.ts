import { realSandbox } from "@specs/helpers/platform/sandbox";
import { SandboxCheck } from "@src/features/gallery/publish/check/sandbox-check";
import { describe, expect, it } from "vitest";

const strategy = (source: string) => ({ language: "javascript", source });

async function check(source: string) {
  const result = await new SandboxCheck(await realSandbox()).run(strategy(source));
  return result.show({
    passed: () => ({ passed: true }),
    failed: (failure) => ({ passed: false, failure: failure.name }),
  });
}

describe("SandboxCheck", () => {
  it("passes a strategy that returns a valid action", async () => {
    const result = await check('function decide() { return { type: "wait" }; }');
    expect(result).toEqual({ passed: true });
  });

  it("names a strategy that cannot run as failed to run", async () => {
    const result = await check("function decide( {");
    expect(result).toMatchObject({ passed: false, failure: "failed-to-run" });
  });

  it("names a strategy with no decide function as failed to run", async () => {
    const result = await check("const x = 1;");
    expect(result).toMatchObject({ passed: false, failure: "failed-to-run" });
  });

  it("names a strategy that runs out of time as over a limit", async () => {
    const result = await check("function decide() { while (true) {} }");
    expect(result).toMatchObject({ passed: false, failure: "over-limit" });
  });

  it("names a strategy that nests calls without end as over a limit", async () => {
    const result = await check("function decide() { return decide(); }");
    expect(result).toMatchObject({ passed: false, failure: "over-limit" });
  });

  it("names a strategy that returns an unknown action as an invalid action", async () => {
    const result = await check('function decide() { return { type: "fly" }; }');
    expect(result).toMatchObject({ passed: false, failure: "invalid-action" });
  });

  it("names a strategy that returns nothing as an invalid action", async () => {
    const result = await check("function decide() {}");
    expect(result).toMatchObject({ passed: false, failure: "invalid-action" });
  });
});
