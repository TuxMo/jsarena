import { render, unmountAll } from "@specs/helpers/ui/render";
import { ReasonSelect } from "@src/features/gallery/bot/report/reason-select";
import { afterEach, describe, expect, it, vi } from "vitest";
import { page, userEvent } from "vitest/browser";

afterEach(unmountAll);
describe("ReasonSelect", () => {
  it("shows the current reason in a labelled list", async () => {
    await render(<ReasonSelect reason="abusive" onChoose={vi.fn()} />);
    await expect.element(page.getByLabelText(/^Reason:/)).toHaveTextContent("Abusive");
  });
  it("tells the caller which reason the player chose", async () => {
    const onChoose = vi.fn();
    await render(<ReasonSelect reason="abusive" onChoose={onChoose} />);
    await userEvent.click(page.getByLabelText(/^Reason:/).element());
    await userEvent.click(page.getByRole("option", { name: "Something else" }));
    expect(onChoose).toHaveBeenCalledWith("other");
  });
});
