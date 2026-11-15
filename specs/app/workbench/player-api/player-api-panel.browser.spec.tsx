import { render, unmountAll } from "@specs/helpers/ui/render";
import { PlayerApiPanel } from "@src/app/workbench/player-api/player-api-panel";
import { afterEach, describe, expect, it } from "vitest";
import { page } from "vitest/browser";

afterEach(unmountAll);

describe("PlayerApiPanel", () => {
  it("introduces the decide function", async () => {
    await render(<PlayerApiPanel />);
    await expect.element(page.getByText(/the arena calls decide\(state\) once/)).toBeVisible();
  });

  it("shows what decide receives and what it can return", async () => {
    await render(<PlayerApiPanel />);
    await expect.element(page.getByRole("heading", { name: "What decide receives" })).toBeVisible();
    await expect.element(page.getByText(/\{ type: "attack", target: id \}/)).toBeVisible();
  });

  it("states the limits from the sandbox settings", async () => {
    await render(<PlayerApiPanel />);
    const limits = page.getByRole("list", { name: "Limits" }).getByRole("listitem");
    expect(limits.elements().map((item) => item.textContent)).toEqual(
      expect.arrayContaining([
        "Code size: up to 32 KiB.",
        "Thinking time: about 100 ms per turn.",
        "Memory: 16 MiB.",
        "Returned action: up to 4,096 characters of JSON.",
      ]),
    );
  });
});
