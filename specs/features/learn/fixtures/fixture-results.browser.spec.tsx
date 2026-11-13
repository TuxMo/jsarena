import { FAILED_EDGE, PASSED_CRYPT, specChallengeRun } from "@specs/helpers/game/lessons";
import { render, unmountAll } from "@specs/helpers/ui/render";
import { FixtureResults } from "@src/features/learn/fixtures/fixture-results";
import { afterEach, describe, expect, it, vi } from "vitest";
import { page, userEvent } from "vitest/browser";

afterEach(unmountAll);

const run = specChallengeRun([PASSED_CRYPT, FAILED_EDGE]);

describe("FixtureResults", () => {
  it("says whether each fixture passed and why", async () => {
    const { container } = await render(
      <FixtureResults run={run} selectedId="crypt" onSelect={vi.fn()} />,
    );
    expect([...container.querySelectorAll("li")].map((item) => item.className)).toEqual([
      "passed",
      "failed",
    ]);
    await expect.element(page.getByText("The crypt: Reached the exit.")).toBeVisible();
    await expect.element(page.getByText("The edge of the map: Stepped on a trap.")).toBeVisible();
  });

  it("marks the fixture being shown", async () => {
    await render(<FixtureResults run={run} selectedId="crypt" onSelect={vi.fn()} />);
    await expect
      .element(page.getByRole("button", { name: "Show The crypt" }))
      .toHaveAttribute("aria-pressed", "true");
    await expect
      .element(page.getByRole("button", { name: "Show The edge of the map" }))
      .toHaveAttribute("aria-pressed", "false");
  });

  it("asks to show another fixture", async () => {
    const onSelect = vi.fn();
    await render(<FixtureResults run={run} selectedId="crypt" onSelect={onSelect} />);
    await userEvent.click(page.getByRole("button", { name: "Show The edge of the map" }));
    expect(onSelect).toHaveBeenCalledWith("edge");
  });
});
