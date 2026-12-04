import type { Page } from "@playwright/test";
import { describe, expect, it, vi } from "vitest";
import { DemoControls } from "../../../scripts/demo/controls.ts";

function fakeLocator() {
  const leaf = {
    click: vi.fn().mockResolvedValue(undefined),
    waitFor: vi.fn().mockResolvedValue(undefined),
  };
  return { ...leaf, first: vi.fn(() => leaf), getByRole: vi.fn(() => leaf) };
}

function fakeControlsPage() {
  const target = fakeLocator();
  const page = {
    getByRole: vi.fn(() => target),
    locator: vi.fn(() => target),
  };
  return { page: page as unknown as Page, spies: page, target };
}

describe("DemoControls", () => {
  it("clicks exact and first links and buttons", async () => {
    const { page, target } = fakeControlsPage();
    const controls = new DemoControls(page);
    await controls.clickLink("Start");
    await controls.clickLink(/Patrol/, true);
    await controls.clickButton("Hints");
    await controls.clickButton("Try in Battle", true);
    expect(target.click).toHaveBeenCalledTimes(4);
  });

  it("clicks main navigation, aria buttons, and speed options", async () => {
    const { page, target } = fakeControlsPage();
    const controls = new DemoControls(page);
    await controls.navMain("Learn");
    await controls.clickAria("Play");
    await controls.waitForAria("Pause", 5000);
    await controls.selectSpeed("4×");
    expect(target.waitFor).toHaveBeenCalledWith({ timeout: 5000 });
  });
});
