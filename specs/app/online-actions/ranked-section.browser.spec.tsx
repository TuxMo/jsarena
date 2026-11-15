import { GET_PROFILE, WITHOUT_HANDLE } from "@specs/app/account/support";
import { disposeLaunched, launch, type Setup } from "@specs/app/online";
import { entryOf, jsonReply } from "@specs/features/gallery/fixtures/bots";
import { renderInApp } from "@specs/helpers/ui/in-app";
import { unmountAll } from "@specs/helpers/ui/render";
import { RankedSection } from "@src/app/online-actions/ranked-section";
import { afterEach, describe, expect, it } from "vitest";
import { page } from "vitest/browser";

afterEach(async () => {
  await unmountAll();
  disposeLaunched();
});

const MINE = {
  ...entryOf({ id: "own-1", displayName: "Mine", ownerHandle: "ada" }),
  moderation: "visible",
  moderationReason: null,
  rank: 1,
};

async function open(setup: Setup = {}) {
  const launched = await launch(setup);
  await renderInApp(<RankedSection />, { services: launched.services });
  return launched;
}

describe("RankedSection", () => {
  it("asks a signed-out player to sign in and sends nothing", async () => {
    const { requests } = await open();
    await expect.element(page.getByText("Sign in to play ranked battles.")).toBeVisible();
    expect(requests).toEqual([]);
  });
  it("asks for a handle before any ranked request", async () => {
    const { requests } = await open({ hinted: true, routes: { [GET_PROFILE]: WITHOUT_HANDLE } });
    await expect.element(page.getByText("Choose a handle to play ranked battles.")).toBeVisible();
    expect(requests).not.toContain("GET /api/me/published");
  });
  it("lets a signed-in player with a handle choose a monster", async () => {
    const routes = { "GET /api/me/published": () => jsonReply({ items: [MINE] }) };
    await open({ hinted: true, routes });
    await expect.element(page.getByRole("combobox", { name: "Your monster" })).toBeVisible();
  });
});
