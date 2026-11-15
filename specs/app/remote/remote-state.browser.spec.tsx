import { render, unmountAll } from "@specs/helpers/ui/render";
import { expectText } from "@specs/helpers/ui/text";
import { ApiFailure } from "@src/app/api/failure";
import { Failed, Pending, Ready, type Remote } from "@src/app/remote/remote";
import { RemoteState } from "@src/app/remote/remote-state";
import { afterEach, describe, expect, it, vi } from "vitest";
import { page, userEvent } from "vitest/browser";

afterEach(unmountAll);

function show(remote: Remote<number>, retry = vi.fn()) {
  return render(
    <RemoteState remote={remote} retry={retry} loadingText="Fetching the number.">
      {(value) => <p>value {value}</p>}
    </RemoteState>,
  );
}

describe("RemoteState", () => {
  it("says what is loading", async () => {
    await show(new Pending());
    await expect.element(page.getByRole("status")).toHaveTextContent("Fetching the number.");
  });
  it("shows the loaded value", async () => {
    await show(new Ready(5));
    await expect.element(page.getByText("value 5")).toBeVisible();
  });
  it("explains a failure in words and offers another try", async () => {
    const retry = vi.fn();
    await show(new Failed(ApiFailure.UNREACHABLE), retry);
    await expectText(
      page.getByRole("alert"),
      /^The online service could not be reached\. Play continues locally\./,
    );
    await userEvent.click(page.getByRole("button", { name: "Try again" }));
    expect(retry).toHaveBeenCalledOnce();
  });
});
