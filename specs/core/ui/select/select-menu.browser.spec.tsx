import { render, unmountAll } from "@specs/helpers/ui/render";
import { SelectMenu } from "@src/core/ui/select/select-menu";
import { afterEach, describe, expect, it, vi } from "vitest";
import { page, userEvent } from "vitest/browser";

afterEach(unmountAll);

const options = [
  { value: "first", label: "First" },
  { value: "second", label: "Second" },
];

describe("SelectMenu", () => {
  it("falls back to the first option when the value is unavailable", async () => {
    await render(
      <SelectMenu label="Choice" value="missing" options={options} onChange={vi.fn()} />,
    );
    await expect.element(page.getByLabelText("Choice: First")).toBeVisible();
  });

  it("renders an empty selection when there are no options", async () => {
    await render(<SelectMenu label="Choice" value="missing" options={[]} onChange={vi.fn()} />);
    await expect.element(page.getByLabelText("Choice:")).toBeVisible();
  });

  it("selects an option and closes the menu", async () => {
    const change = vi.fn();
    await render(<SelectMenu label="Choice" value="first" options={options} onChange={change} />);
    const summary = page.getByLabelText("Choice: First");
    await userEvent.click(summary.element());
    await userEvent.click(page.getByRole("option", { name: "Second" }));
    expect(change).toHaveBeenCalledWith("second");
    expect(summary.element().closest("details")).not.toHaveAttribute("open");
  });
});
