import { specController } from "@specs/helpers/game/draft-controller";
import { render, unmountAll } from "@specs/helpers/ui/render";
import { MonsterCard } from "@src/app/workbench/monster/monster-card";
import { afterEach, describe, expect, it } from "vitest";
import { page, userEvent } from "vitest/browser";

afterEach(unmountAll);

describe("MonsterCard", () => {
  it("shows the player's monster", async () => {
    await render(<MonsterCard controller={specController()} />);
    await expect.element(page.getByRole("img", { name: /^Your monster: / })).toBeVisible();
  });

  it("rerolls the appearance on request", async () => {
    const controller = specController();
    await render(<MonsterCard controller={controller} />);
    await userEvent.click(page.getByRole("button", { name: "Reroll appearance" }));
    expect(controller.reroll).toHaveBeenCalledTimes(1);
  });

  it("offers to undo only after a reroll", async () => {
    const { rerender } = await render(<MonsterCard controller={specController()} />);
    await expect.element(page.getByRole("button", { name: "Undo reroll" })).not.toBeInTheDocument();
    const controller = specController({ canUndoReroll: true });
    await rerender(<MonsterCard controller={controller} />);
    await userEvent.click(page.getByRole("button", { name: "Undo reroll" }));
    expect(controller.undoReroll).toHaveBeenCalledTimes(1);
  });
  it("keeps keyboard focus on Reroll once the undo button goes away", async () => {
    const { rerender } = await render(
      <MonsterCard controller={specController({ canUndoReroll: true })} />,
    );
    await userEvent.click(page.getByRole("button", { name: "Undo reroll" }));
    await rerender(<MonsterCard controller={specController()} />);
    await expect.element(page.getByRole("button", { name: "Reroll appearance" })).toHaveFocus();
  });
});
