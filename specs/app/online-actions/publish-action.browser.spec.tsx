import { GET_PROFILE, json, PUT_HANDLE, WITHOUT_HANDLE } from "@specs/app/account/support";
import { disposeLaunched, launch, type Setup } from "@specs/app/online";
import { renderInApp } from "@specs/helpers/ui/in-app";
import { unmountAll } from "@specs/helpers/ui/render";
import { PublishAction } from "@src/app/online-actions/publish-action";
import { LocalDraft } from "@src/core/storage/draft";
import { afterEach, describe, expect, it } from "vitest";
import { page, userEvent } from "vitest/browser";

afterEach(async () => {
  await unmountAll();
  disposeLaunched();
});

const WAIT = "function decide() { return { type: 'wait' }; }";
const DRAFT = LocalDraft.fresh(
  { language: "javascript", source: WAIT },
  {
    seed: 4,
    generatorVersion: 2,
    recipe: {
      silhouette: "ghost",
      paletteId: "moonlight",
      eyes: "round",
      mouth: "grin",
      accessory: "none",
    } as const,
  },
  1,
).record();
const PUBLISHED = () => json({ itemId: "item-1", revision: 1 }, 201);

async function open(setup: Setup = {}) {
  const launched = await launch(setup);
  await renderInApp(<PublishAction draft={DRAFT} />, { services: launched.services });
  return launched;
}

const publishButton = () => page.getByRole("button", { name: "Publish monster", exact: true });

describe("PublishAction signed out", () => {
  it("offers sign-in in place of the publish button and sends nothing", async () => {
    const { requests } = await open();
    await expect.element(page.getByText("Sign in to publish your monster.")).toBeVisible();
    expect([publishButton().query(), requests]).toEqual([null, []]);
  });
});

describe("PublishAction announcements", () => {
  it("announces the publish result in a live region within one second", async () => {
    await open({ hinted: true, routes: { "POST /api/published": PUBLISHED } });
    await userEvent.click(publishButton());
    await userEvent.fill(page.getByRole("textbox", { name: "Monster name" }), "Gloom");
    await userEvent.click(page.getByRole("button", { name: "Publish", exact: true }));
    const result = page.getByText(/Published\. Your monster is now in the gallery/);
    await expect.element(result, { timeout: 1000 }).toBeVisible();
    expect(result.element().closest('[role="status"]')).not.toBeNull();
  });
});

describe("PublishAction signed in", () => {
  it("warns that the code is readable before anything is sent", async () => {
    const { requests } = await open({ hinted: true });
    await userEvent.click(publishButton());
    await expect
      .element(page.getByText(/Anyone can read the code of a published monster/))
      .toBeVisible();
    expect(requests.some((request) => request.startsWith("POST"))).toBe(false);
  });
  it("publishes the draft once the player names it and confirms", async () => {
    const { requests } = await open({ hinted: true, routes: { "POST /api/published": PUBLISHED } });
    await userEvent.click(publishButton());
    await userEvent.fill(page.getByRole("textbox", { name: "Monster name" }), "Gloom");
    await userEvent.click(page.getByRole("button", { name: "Publish", exact: true }));
    await expect
      .element(page.getByText(/Published\. Your monster is now in the gallery/))
      .toBeVisible();
    expect(requests).toContain("POST /api/published");
  });
  it("asks for a handle first and opens nothing until one is saved", async () => {
    const routes = { [GET_PROFILE]: WITHOUT_HANDLE, [PUT_HANDLE]: () => json({ handle: "ada_1" }) };
    await open({ hinted: true, routes });
    await userEvent.click(publishButton());
    await expect.element(page.getByRole("dialog", { name: "Choose your handle" })).toBeVisible();
    expect(page.getByRole("dialog", { name: "Publish monster" }).query()).toBeNull();
  });
  it("opens the publish dialog after the handle is saved", async () => {
    const routes = { [GET_PROFILE]: WITHOUT_HANDLE, [PUT_HANDLE]: () => json({ handle: "ada_1" }) };
    await open({ hinted: true, routes });
    await userEvent.click(publishButton());
    await userEvent.fill(page.getByRole("textbox", { name: "Handle" }), "ada_1");
    await userEvent.click(page.getByRole("button", { name: "Save handle" }));
    await expect.element(page.getByRole("dialog", { name: "Publish monster" })).toBeVisible();
  });
  it("closes the publish dialog and keeps the button", async () => {
    await open({ hinted: true });
    await userEvent.click(publishButton());
    await userEvent.click(page.getByRole("button", { name: "Close" }));
    expect(page.getByRole("dialog").query()).toBeNull();
    await expect.element(publishButton()).toBeVisible();
  });
});
