import { render, unmountAll } from "@specs/helpers/ui/render";
import { useChoice } from "@src/features/ranked/setup/choice/use-choice";
import { afterEach, describe, expect, it } from "vitest";
import { page, userEvent } from "vitest/browser";

afterEach(unmountAll);

const ITEMS = [{ id: "one" }, { id: "two" }];

function Probe({ items }: { readonly items: readonly { readonly id: string }[] }) {
  const choice = useChoice(items);
  return (
    <div>
      <p>selected {choice.selected()?.id ?? "nothing"}</p>
      <button type="button" onClick={() => choice.choose("two")}>
        pick two
      </button>
      <button type="button" onClick={() => choice.choose("gone")}>
        pick gone
      </button>
    </div>
  );
}

describe("useChoice", () => {
  it("selects the first item until the player chooses", async () => {
    await render(<Probe items={ITEMS} />);
    await expect.element(page.getByText("selected one")).toBeVisible();
  });

  it("selects the item the player chose", async () => {
    await render(<Probe items={ITEMS} />);
    await userEvent.click(page.getByRole("button", { name: "pick two" }));
    await expect.element(page.getByText("selected two")).toBeVisible();
  });

  it("falls back to the first item when the chosen one is gone", async () => {
    await render(<Probe items={ITEMS} />);
    await userEvent.click(page.getByRole("button", { name: "pick gone" }));
    await expect.element(page.getByText("selected one")).toBeVisible();
  });

  it("selects nothing when there are no items", async () => {
    await render(<Probe items={[]} />);
    await expect.element(page.getByText("selected nothing")).toBeVisible();
  });
});
