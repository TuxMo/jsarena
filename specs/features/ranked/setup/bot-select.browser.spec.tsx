import { render, unmountAll } from "@specs/helpers/ui/render";
import { BotSelect } from "@src/features/ranked/setup/bot-select";
import { afterEach, describe, expect, it, vi } from "vitest";
import { page, userEvent } from "vitest/browser";

afterEach(unmountAll);

const OPTIONS = [
  { id: "a", label: "Alpha (rating 1200)" },
  { id: "b", label: "Beta (rating 1300)" },
];

describe("BotSelect", () => {
  it("names the field and lists each option", async () => {
    await render(<BotSelect label="Opponent" options={OPTIONS} value="a" onChange={vi.fn()} />);
    const field = page.getByLabelText(/^Opponent:/);
    await userEvent.click(field);
    await expect
      .element(page.getByRole("option", { name: "Beta (rating 1300)" }))
      .toBeInTheDocument();
    await expect.element(field).toHaveTextContent("Alpha (rating 1200)");
  });
  it("reports the chosen option's identifier", async () => {
    const onChange = vi.fn();
    await render(<BotSelect label="Opponent" options={OPTIONS} value="a" onChange={onChange} />);
    await userEvent.click(page.getByLabelText(/^Opponent:/).element());
    await userEvent.click(page.getByRole("option", { name: "Beta (rating 1300)" }));
    expect(onChange).toHaveBeenCalledExactlyOnceWith("b");
  });
});
