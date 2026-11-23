import { specController } from "@specs/helpers/game/draft-controller";
import { render, unmountAll } from "@specs/helpers/ui/render";
import { MonsterCard } from "@src/app/workbench/monster/monster-card";
import { afterEach, describe, expect, it, vi } from "vitest";
import { page, userEvent } from "vitest/browser";

afterEach(unmountAll);

describe("MonsterCard", () => {
  it("shows the player's monster", async () => {
    await render(<MonsterCard controller={specController()} onSave={() => undefined} />);
    await expect.element(page.getByRole("img", { name: /^Your monster: / })).toBeVisible();
  });

  it("keeps a reroll local until it is saved", async () => {
    const controller = specController();
    await render(<MonsterCard controller={controller} onSave={() => undefined} />);
    await userEvent.click(page.getByRole("button", { name: "Reroll appearance" }));
    expect(controller.adoptAppearance).not.toHaveBeenCalled();
    await userEvent.click(page.getByRole("button", { name: "Save appearance" }));
    expect(controller.adoptAppearance).toHaveBeenCalledTimes(1);
  });

  it("reports a successful save after updating the draft", async () => {
    const onSave = vi.fn();
    await render(<MonsterCard controller={specController()} onSave={onSave} />);
    await userEvent.click(page.getByRole("button", { name: "Save appearance" }));
    expect(onSave).toHaveBeenCalledTimes(1);
  });

  it("saves explicit appearance choices to the draft", async () => {
    const controller = specController();
    await render(<MonsterCard controller={controller} onSave={() => undefined} />);
    await userEvent.selectOptions(page.getByRole("combobox", { name: "Palette" }), "ember");
    await userEvent.click(page.getByRole("button", { name: "Save appearance" }));
    expect(controller.adoptAppearance).toHaveBeenCalledWith(
      expect.objectContaining({ recipe: expect.objectContaining({ paletteId: "ember" }) }),
    );
  });
});
