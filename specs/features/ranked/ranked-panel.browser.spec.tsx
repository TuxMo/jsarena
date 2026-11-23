import { type ScriptedReply, ScriptedServer } from "@specs/helpers/platform/scripted-server";
import { disposeServices } from "@specs/helpers/platform/services";
import { renderInApp } from "@specs/helpers/ui/in-app";
import { unmountAll } from "@specs/helpers/ui/render";
import { RankedPanel } from "@src/features/ranked/ranked-panel";
import { afterEach, describe, expect, it } from "vitest";
import { page, userEvent } from "vitest/browser";

afterEach(async () => {
  await unmountAll();
  disposeServices();
});

const WAIT = { language: "javascript", source: "function decide() { return { type: 'wait' }; }" };
const OWN = {
  ownItemId: "own-item",
  opponentItemId: "rival-item",
  strategy: WAIT,
  appearance: {
    seed: 3,
    generatorVersion: 2,
    recipe: {
      silhouette: "ghost",
      paletteId: "moonlight",
      eyes: "round",
      mouth: "grin",
      accessory: "none",
    } as const,
  },
};
const RESULT_TIMEOUT = { timeout: 30_000 };

async function open(replies: readonly ScriptedReply[]) {
  const scripted = new ScriptedServer(replies);
  await renderInApp(<RankedPanel api={scripted.api} attempt={OWN} />);
  return scripted;
}

const start = () => userEvent.click(page.getByRole("button", { name: "Start challenge" }));

describe("RankedPanel", () => {
  it("sends nothing until the player starts a challenge", async () => {
    const { sent } = await open([]);
    await expect.element(page.getByRole("heading", { name: "Ranked challenge" })).toBeVisible();
    expect(sent).toEqual([]);
  });

  it("plays the match in the browser and shows the submitted label and rating change", async () => {
    const { sent } = await open([
      ScriptedServer.reply(200, ScriptedServer.OFFER),
      ScriptedServer.reply(200, { ...ScriptedServer.ACCEPTED, challengerDelta: 16 }),
    ]);
    await start();
    await expect
      .element(
        page.getByText("Submitted. Accepted but not re-checked by the server."),
        RESULT_TIMEOUT,
      )
      .toBeVisible();
    await expect.element(page.getByText("Rating change: +16")).toBeVisible();
    expect(sent.map((request) => request.path)).toEqual([
      "/api/challenges",
      "/api/challenges/challenge-1/replay",
    ]);
  });

  it("shows the rejection with the wait time and offers another try", async () => {
    await open([ScriptedServer.refusal("rate.limited", 12)]);
    await start();
    await expect
      .element(
        page.getByText("You have reached the limit for this action. Try again in 12 seconds."),
      )
      .toBeVisible();
    await expect.element(page.getByRole("button", { name: "Try again" })).toBeEnabled();
  });

  it("labels the result local and unverified when the replay is rejected", async () => {
    await open([
      ScriptedServer.reply(200, ScriptedServer.OFFER),
      ScriptedServer.refusal("revision.superseded"),
    ]);
    await start();
    await expect
      .element(page.getByText("Local result.", { exact: false }), RESULT_TIMEOUT)
      .toBeVisible();
    await expect.element(page.getByText(/Rating change/)).not.toBeInTheDocument();
  });

  it("disables the start button while a match is in progress", async () => {
    await open([
      ScriptedServer.reply(200, ScriptedServer.OFFER),
      ScriptedServer.reply(200, ScriptedServer.ACCEPTED),
    ]);
    await start();
    await expect.element(page.getByRole("button", { name: "Start challenge" })).toBeDisabled();
    await expect
      .element(page.getByText("Submitted.", { exact: false }), RESULT_TIMEOUT)
      .toBeVisible();
  });
});
