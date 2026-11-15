import { render, unmountAll } from "@specs/helpers/ui/render";
import { ReasonSelect } from "@src/features/gallery/bot/report/reason-select";
import { afterEach, describe, expect, it, vi } from "vitest";
import { page, userEvent } from "vitest/browser";

afterEach(unmountAll);
describe("ReasonSelect", () => {
  it("shows the current reason in a labelled list", async () => {
    await render(<ReasonSelect reason="abusive" onChoose={vi.fn()} />);
    await expect.element(page.getByRole("combobox", { name: "Reason" })).toHaveValue("abusive");
  });
  it("tells the caller which reason the player chose", async () => {
    const onChoose = vi.fn();
    await render(<ReasonSelect reason="abusive" onChoose={onChoose} />);
    await userEvent.selectOptions(page.getByRole("combobox", { name: "Reason" }), "other");
    expect(onChoose).toHaveBeenCalledWith("other");
  });
});
