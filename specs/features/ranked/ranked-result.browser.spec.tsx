import { specDuelReplay } from "@specs/helpers/game/duel";
import { ScriptedServer } from "@specs/helpers/platform/scripted-server";
import { render, unmountAll } from "@specs/helpers/ui/render";
import { ApiFailure } from "@src/app/api/failure";
import { DuelSide } from "@src/core/opponents/duel";
import { LocalResult, Recorded, Refused } from "@src/features/ranked/duel/outcome";
import { RankedResult } from "@src/features/ranked/ranked-result";
import { afterEach, describe, expect, it } from "vitest";
import { page } from "vitest/browser";

afterEach(unmountAll);

const WIN = { winnerId: DuelSide.PLAYER.id, reason: "last-standing" } as const;
const LOSS = { winnerId: DuelSide.RIVAL.id, reason: "last-standing" } as const;

const recorded = (challengerDelta: number) =>
  new Recorded(specDuelReplay([], WIN), {
    ...ScriptedServer.ACCEPTED,
    verification: "submitted" as const,
    challengerDelta,
  });

describe("RankedResult", () => {
  it("names the winner from the challenger's point of view", async () => {
    await render(<RankedResult outcome={recorded(16)} />);
    await expect.element(page.getByText("You win as the last monster standing.")).toBeVisible();
  });

  it("shows a gained rating with a plus sign", async () => {
    await render(<RankedResult outcome={recorded(16)} />);
    await expect.element(page.getByText("Rating change: +16")).toBeVisible();
  });

  it("shows a lost rating with a minus sign", async () => {
    await render(<RankedResult outcome={recorded(-12)} />);
    await expect.element(page.getByText("Rating change: -12")).toBeVisible();
  });

  it("shows an unchanged rating as zero", async () => {
    await render(<RankedResult outcome={recorded(0)} />);
    await expect.element(page.getByText("Rating change: 0")).toBeVisible();
  });

  it("shows a local result without any rating change", async () => {
    const outcome = new LocalResult(specDuelReplay([], LOSS), ApiFailure.of("revision.superseded"));
    await render(<RankedResult outcome={outcome} />);
    await expect
      .element(page.getByText("Your opponent wins as the last monster standing."))
      .toBeVisible();
    await expect.element(page.getByText(/Rating change/)).not.toBeInTheDocument();
  });

  it("shows nothing when the match was refused", async () => {
    const outcome = new Refused(ApiFailure.of("pair.limit"));
    const { container } = await render(<RankedResult outcome={outcome} />);
    expect(container.textContent).toBe("");
  });
});
