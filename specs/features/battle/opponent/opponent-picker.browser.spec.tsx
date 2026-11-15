import { render, unmountAll } from "@specs/helpers/ui/render";
import { Opponents } from "@src/core/opponents/roster";
import { OpponentPicker } from "@src/features/battle/opponent/opponent-picker";
import { afterEach, describe, expect, it, vi } from "vitest";
import { page, userEvent } from "vitest/browser";

afterEach(unmountAll);

describe("OpponentPicker", () => {
  it("offers every built-in opponent with its temperament", async () => {
    await render(<OpponentPicker selectedId="chaser" onChoose={vi.fn()} disabled={false} />);
    for (const opponent of Opponents.ROSTER.all()) {
      await expect
        .element(page.getByRole("radio", { name: new RegExp(opponent.name) }))
        .toBeVisible();
    }
  });

  it("marks the chosen opponent", async () => {
    await render(<OpponentPicker selectedId="chaser" onChoose={vi.fn()} disabled={false} />);
    await expect.element(page.getByRole("radio", { name: /The Hungry Chaser/ })).toBeChecked();
  });

  it("reports a new choice", async () => {
    const onChoose = vi.fn();
    await render(<OpponentPicker selectedId="chaser" onChoose={onChoose} disabled={false} />);
    await userEvent.click(page.getByRole("radio", { name: /The Lantern Patrol/ }));
    expect(onChoose).toHaveBeenCalledWith("patrol");
  });

  it("cannot change opponents during a match", async () => {
    await render(<OpponentPicker selectedId="chaser" onChoose={vi.fn()} disabled />);
    await expect.element(page.getByRole("radio", { name: /The Lantern Patrol/ })).toBeDisabled();
  });
  it("shows each opponent's monster without naming it twice", async () => {
    const { container } = await render(
      <OpponentPicker selectedId="chaser" onChoose={vi.fn()} disabled={false} />,
    );
    expect(container.querySelectorAll("[aria-hidden=true] img")).toHaveLength(
      Opponents.ROSTER.all().length * 2,
    );
  });

  it("names the choice once for assistive technology", async () => {
    const { container } = await render(
      <OpponentPicker selectedId="chaser" onChoose={vi.fn()} disabled={false} />,
    );
    expect([
      container.querySelectorAll("[role=radiogroup]").length,
      container.querySelectorAll("fieldset").length,
    ]).toEqual([0, 1]);
  });
});
