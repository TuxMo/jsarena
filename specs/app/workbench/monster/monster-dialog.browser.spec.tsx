import { specController } from "@specs/helpers/game/draft-controller";
import { render, unmountAll } from "@specs/helpers/ui/render";
import { MonsterDialog } from "@src/app/workbench/monster/monster-dialog";
import { afterEach, describe, expect, it, vi } from "vitest";
import { page, userEvent } from "vitest/browser";

afterEach(unmountAll);

describe("MonsterDialog", () => {
  it("shows the player's monster with its appearance options", async () => {
    await render(<MonsterDialog controller={specController()} onClose={vi.fn()} />);
    await expect.element(page.getByRole("dialog", { name: "Your monster" })).toBeVisible();
    await expect.element(page.getByRole("button", { name: "Reroll appearance" })).toBeVisible();
  });

  it("reports that it closed", async () => {
    const onClose = vi.fn();
    await render(<MonsterDialog controller={specController()} onClose={onClose} />);
    await userEvent.click(page.getByRole("button", { name: "Close" }));
    await expect.poll(() => onClose.mock.calls.length).toBe(1);
  });
});
