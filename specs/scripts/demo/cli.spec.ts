import { type Browser, chromium } from "@playwright/test";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ChromeDemoLauncher, DemoCli } from "../../../scripts/demo/cli.ts";
import { DemoPace } from "../../../scripts/demo/pace.ts";

function fakeBrowser() {
  const leaf = {
    click: vi.fn().mockResolvedValue(undefined),
    waitFor: vi.fn().mockResolvedValue(undefined),
  };
  const locator = { ...leaf, first: vi.fn(() => leaf), getByRole: vi.fn(() => leaf) };
  const page = {
    goto: vi.fn().mockResolvedValue(undefined),
    waitForSelector: vi.fn().mockResolvedValue(undefined),
    addScriptTag: vi.fn().mockResolvedValue(undefined),
    addStyleTag: vi.fn().mockResolvedValue(undefined),
    evaluate: vi.fn().mockResolvedValue(undefined),
    getByRole: vi.fn(() => locator),
    locator: vi.fn(() => locator),
    on: vi.fn(),
    once: vi.fn((_event: string, listener: () => void) => listener()),
  };
  const context = { newPage: vi.fn().mockResolvedValue(page) };
  const browser = { newContext: vi.fn().mockResolvedValue(context) };
  return browser as unknown as Browser;
}

const silentStream = () => ({ write: vi.fn() }) as unknown as NodeJS.WriteStream;

afterEach(() => {
  vi.restoreAllMocks();
});

describe("ChromeDemoLauncher", () => {
  it("launches visible chrome with recording window flags", async () => {
    const browser = fakeBrowser();
    const launch = vi.spyOn(chromium, "launch").mockResolvedValue(browser);
    const launched = await new ChromeDemoLauncher().launch();
    expect(launched).toBe(browser);
    expect(launch).toHaveBeenCalledWith(
      expect.objectContaining({ channel: "chrome", headless: false }),
    );
  });
});

describe("DemoCli", () => {
  it("runs all demo segments and waits for window close", async () => {
    const output = silentStream();
    const pace = new DemoPace(async () => {});
    const launcher = { launch: vi.fn().mockResolvedValue(fakeBrowser()) };
    const code = await new DemoCli("http://localhost:4173", launcher).run(pace, output);
    expect(code).toBe(0);
    expect(output.write).toHaveBeenCalledWith(expect.stringContaining("Recording run complete"));
  });

  it("reports failures to error output and returns exit code 1", async () => {
    const errorOutput = silentStream();
    const launcher = { launch: vi.fn().mockRejectedValue(new Error("no chrome")) };
    const code = await new DemoCli("http://localhost:4173", launcher).run(
      new DemoPace(async () => {}),
      silentStream(),
      errorOutput,
    );
    expect(code).toBe(1);
    expect(errorOutput.write).toHaveBeenCalledWith("Error: no chrome\n");
  });
});
