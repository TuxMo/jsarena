import { specController } from "@specs/helpers/game/draft-controller";
import { render, unmountAll } from "@specs/helpers/ui/render";
import { MonsterAvatar } from "@src/app/workbench/monster/monster-avatar";
import { afterEach, describe, expect, it } from "vitest";
import { page, userEvent } from "vitest/browser";

afterEach(unmountAll);

describe("MonsterAvatar", () => {
  it("shows the player's monster with a way to change its look", async () => {
    await render(<MonsterAvatar controller={specController()} />);
    await expect.element(page.getByRole("img", { name: /^Your monster: / })).toBeVisible();
    await expect.element(page.getByRole("button", { name: "Change look" })).toBeVisible();
  });

  it("keeps the appearance options out of the way until asked", async () => {
    await render(<MonsterAvatar controller={specController()} />);
    await expect.element(page.getByRole("dialog")).not.toBeInTheDocument();
  });

  it("opens the appearance options on request", async () => {
    const controller = specController();
    await render(<MonsterAvatar controller={controller} />);
    await userEvent.click(page.getByRole("button", { name: "Change look" }));
    await userEvent.click(page.getByRole("button", { name: "Reroll appearance" }));
    expect(controller.adoptAppearance).not.toHaveBeenCalled();
    await userEvent.click(page.getByRole("button", { name: "Save appearance" }));
    expect(controller.adoptAppearance).toHaveBeenCalledTimes(1);
  });

  it("names the monster only once while the options are open", async () => {
    await render(<MonsterAvatar controller={specController()} />);
    await userEvent.click(page.getByRole("button", { name: "Change look" }));
    await expect.element(page.getByRole("img", { name: /^Your monster: / })).toBeVisible();
  });

  it("closes the options and returns focus to the button that opened them", async () => {
    await render(<MonsterAvatar controller={specController()} />);
    await userEvent.click(page.getByRole("button", { name: "Change look" }));
    await userEvent.click(page.getByRole("button", { name: "Close" }));
    await expect.element(page.getByRole("dialog")).not.toBeInTheDocument();
    await expect.element(page.getByRole("button", { name: "Change look" })).toHaveFocus();
  });

  it("discards preview changes when it closes", async () => {
    const controller = specController();
    await render(<MonsterAvatar controller={controller} />);
    await userEvent.click(page.getByRole("button", { name: "Change look" }));
    await userEvent.click(page.getByRole("button", { name: "Reroll appearance" }));
    await userEvent.click(page.getByRole("button", { name: "Close" }));
    expect(controller.adoptAppearance).not.toHaveBeenCalled();
  });

  it("closes the options with the escape key", async () => {
    await render(<MonsterAvatar controller={specController()} />);
    await userEvent.click(page.getByRole("button", { name: "Change look" }));
    await userEvent.keyboard("{Escape}");
    await expect.element(page.getByRole("dialog")).not.toBeInTheDocument();
  });
});
