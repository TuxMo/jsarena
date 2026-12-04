import type { Page } from "@playwright/test";
import { describe, expect, it, vi } from "vitest";
import { DemoStage } from "../../../scripts/demo/stage.ts";

function fakeStagePage() {
  const page = {
    goto: vi.fn().mockResolvedValue(undefined),
    waitForSelector: vi.fn().mockResolvedValue(undefined),
    addScriptTag: vi.fn().mockResolvedValue(undefined),
    addStyleTag: vi.fn().mockResolvedValue(undefined),
    evaluate: vi.fn().mockResolvedValue(undefined),
    on: vi.fn(),
  };
  const output = { write: vi.fn() } as unknown as NodeJS.WriteStream;
  return { page: page as unknown as Page, spies: page, output };
}

describe("DemoStage", () => {
  it("logs segment start and completion", async () => {
    const { page, output } = fakeStagePage();
    const stage = new DemoStage(page, output);
    await stage.segment("Landing", async () => {});
    expect(output.write).toHaveBeenNthCalledWith(1, "\n▶  Landing\n");
    expect(output.write).toHaveBeenNthCalledWith(2, "   done\n");
  });

  it("navigates and waits for headings, text, and subheadings", async () => {
    const { page, spies, output } = fakeStagePage();
    const stage = new DemoStage(page, output);
    await stage.open("http://localhost:4173");
    await stage.waitForHeading("JavaScript", 15_000);
    await stage.waitForText("came along", 10_000);
    await stage.waitForSubheading("Result", 30_000);
    expect(spies.goto).toHaveBeenCalledWith("http://localhost:4173");
  });
});
