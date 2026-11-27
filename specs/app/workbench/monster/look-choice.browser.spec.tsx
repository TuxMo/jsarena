import { render, unmountAll } from "@specs/helpers/ui/render";
import { LookChoice } from "@src/app/workbench/monster/look-choice";
import { afterEach, describe, expect, it, vi } from "vitest";
import { page, userEvent } from "vitest/browser";

afterEach(unmountAll);

describe("LookChoice", () => {
  it("shows visual radio choices and identifies the selected value", async () => {
    await render(
      <LookChoice
        label="Palette"
        value="moonlight"
        choices={["bone", "moonlight"]}
        preview={(choice) => <span>{choice} preview</span>}
        onChoose={vi.fn()}
      />,
    );
    await expect.element(page.getByRole("radio", { name: /moonlight/i })).toBeChecked();
    await expect.element(page.getByText("bone preview")).toBeVisible();
  });

  it("chooses a visual option", async () => {
    const onChoose = vi.fn();
    await render(
      <LookChoice
        label="Palette"
        value="moonlight"
        choices={["bone", "moonlight"]}
        preview={(choice) => <span>{choice} preview</span>}
        onChoose={onChoose}
      />,
    );
    await userEvent.click(page.getByRole("radio", { name: /bone/i }));
    expect(onChoose).toHaveBeenCalledWith("bone");
  });
});
