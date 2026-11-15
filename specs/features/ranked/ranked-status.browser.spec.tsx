import { specDuelReplay } from "@specs/helpers/game/duel";
import { ScriptedServer } from "@specs/helpers/platform/scripted-server";
import { render, unmountAll } from "@specs/helpers/ui/render";
import { ApiFailure } from "@src/app/api/failure";
import { LocalResult, Recorded, Refused } from "@src/features/ranked/duel/outcome";
import { RankedStatus } from "@src/features/ranked/ranked-status";
import { afterEach, describe, expect, it } from "vitest";
import { page } from "vitest/browser";

afterEach(unmountAll);

const REPLAY = specDuelReplay([]);

describe("RankedStatus", () => {
  it("shows the progress of a match in progress", async () => {
    await render(<RankedStatus status="Playing round 3…" outcome={undefined} />);
    await expect.element(page.getByRole("status")).toHaveTextContent("Playing round 3…");
  });

  it("keeps an empty live region before anything happens", async () => {
    await render(<RankedStatus status="" outcome={undefined} />);
    await expect.element(page.getByRole("status")).toHaveTextContent("");
  });

  it("explains a refusal with the wait time", async () => {
    const failure = ApiFailure.of("pair.limit", 90);
    await render(<RankedStatus status="" outcome={new Refused(failure)} />);
    await expect
      .element(page.getByRole("status"))
      .toHaveTextContent("You have already played that matchup recently. Try again in 90 seconds.");
  });

  it("labels a result the server did not take as local and unverified", async () => {
    const failure = ApiFailure.of("revision.superseded");
    await render(<RankedStatus status="" outcome={new LocalResult(REPLAY, failure)} />);
    await expect
      .element(page.getByText("That monster was updated.", { exact: false }))
      .toBeVisible();
    await expect.element(page.getByText("Local result.", { exact: false })).toBeVisible();
  });

  it("labels an accepted result as submitted and not re-checked by the server", async () => {
    const result = { ...ScriptedServer.ACCEPTED, verification: "submitted" as const };
    await render(<RankedStatus status="" outcome={new Recorded(REPLAY, result)} />);
    await expect
      .element(page.getByRole("status"))
      .toHaveTextContent("Submitted. Accepted but not re-checked by the server.");
  });
});
