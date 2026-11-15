import { render, unmountAll } from "@specs/helpers/ui/render";
import { useFlag } from "@src/app/state/use-flag";
import { afterEach, describe, expect, it } from "vitest";
import { page, userEvent } from "vitest/browser";

afterEach(unmountAll);
function Probe() {
  const flag = useFlag();
  return (
    <>
      <output>{String(flag.isRaised())}</output>
      <button type="button" onClick={() => flag.raise()}>
        raise
      </button>
      <button type="button" onClick={() => flag.lower()}>
        lower
      </button>
    </>
  );
}
describe("useFlag", () => {
  it("starts lowered, then follows raise and lower", async () => {
    await render(<Probe />);
    await expect.element(page.getByRole("status")).toHaveTextContent("false");
    await userEvent.click(page.getByRole("button", { name: "raise" }));
    await expect.element(page.getByRole("status")).toHaveTextContent("true");
    await userEvent.click(page.getByRole("button", { name: "lower" }));
    await expect.element(page.getByRole("status")).toHaveTextContent("false");
  });
});
