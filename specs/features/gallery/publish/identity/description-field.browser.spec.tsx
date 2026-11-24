import { render, unmountAll } from "@specs/helpers/ui/render";
import { DescriptionField } from "@src/features/gallery/publish/identity/description-field";
import { afterEach, describe, expect, it, vi } from "vitest";
import { page, userEvent } from "vitest/browser";

afterEach(unmountAll);

describe("DescriptionField", () => {
  it("shows the optional description and its 280-character limit", async () => {
    await render(<DescriptionField description="Guards exits." onChange={vi.fn()} />);
    const field = page.getByRole("textbox", { name: "Description (optional)" });
    await expect.element(field).toHaveValue("Guards exits.");
    expect(field.element().getAttribute("maxlength")).toBe("280");
  });

  it("reports description edits", async () => {
    const onChange = vi.fn();
    await render(<DescriptionField description="" onChange={onChange} />);
    await userEvent.fill(page.getByRole("textbox", { name: "Description (optional)" }), "Waits");
    expect(onChange).toHaveBeenLastCalledWith("Waits");
  });
});
