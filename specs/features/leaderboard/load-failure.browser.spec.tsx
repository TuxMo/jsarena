import { render, unmountAll } from "@specs/helpers/ui/render";
import { LoadFailure } from "@src/features/leaderboard/load-failure";
import { afterEach, describe, expect, it, vi } from "vitest";
import { page, userEvent } from "vitest/browser";

afterEach(unmountAll);

describe("LoadFailure", () => {
  it("announces that the leaderboard could not be loaded", async () => {
    await render(<LoadFailure onRetry={() => undefined} />);

    await expect
      .element(page.getByRole("alert"))
      .toHaveTextContent("The leaderboard could not be loaded.");
  });

  it("asks again when the player activates the retry control", async () => {
    const onRetry = vi.fn();
    await render(<LoadFailure onRetry={onRetry} />);

    await userEvent.click(page.getByRole("button", { name: "Try again" }));

    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
