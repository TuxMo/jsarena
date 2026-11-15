import { render, unmountAll } from "@specs/helpers/ui/render";
import { NameField } from "@src/features/gallery/publish/name-field";
import { afterEach, describe, expect, it, vi } from "vitest";
import { page, userEvent } from "vitest/browser";

afterEach(unmountAll);
describe("NameField", () => {
  it("shows the name it was given under a visible label", async () => {
    await render(<NameField name="Gloom" onChange={vi.fn()} />);
    await expect.element(page.getByRole("textbox", { name: "Monster name" })).toHaveValue("Gloom");
  });
  it("reports what the player types", async () => {
    const onChange = vi.fn();
    await render(<NameField name="" onChange={onChange} />);
    await userEvent.type(page.getByRole("textbox", { name: "Monster name" }), "G");
    expect(onChange).toHaveBeenCalledWith("G");
  });
});
