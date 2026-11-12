import { render, unmountAll } from "@specs/helpers/ui/render";
import { ExpressionPicker } from "@src/features/gallery/expression-picker";
import { afterEach, describe, expect, it, vi } from "vitest";
import { page, userEvent } from "vitest/browser";

afterEach(unmountAll);

describe("ExpressionPicker", () => {
  it("names every expression in the player's language", async () => {
    const { container } = await render(
      <ExpressionPicker expression="neutral" onChoose={vi.fn()} />,
    );
    expect([...container.querySelectorAll("option")].map((option) => option.textContent)).toEqual([
      "Neutral",
      "Focused",
      "Confused",
      "Stunned",
      "Joyful",
    ]);
  });

  it("reports the chosen expression", async () => {
    const onChoose = vi.fn();
    await render(<ExpressionPicker expression="neutral" onChoose={onChoose} />);
    await userEvent.selectOptions(page.getByRole("combobox", { name: "Expression" }), "joyful");
    expect(onChoose).toHaveBeenCalledWith("joyful");
  });
});
