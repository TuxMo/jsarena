import { botOf, entryOf, jsonReply } from "@specs/features/gallery/fixtures/bots";
import { render, unmountAll } from "@specs/helpers/ui/render";
import { App } from "@src/app/app";
import type { Services } from "@src/app/services/services";
import { LocalDraft } from "@src/core/storage/draft";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { json, SIGN_OUT } from "./account/support";
import { disposeLaunched, launch } from "./online";
import { Cloud } from "./sync/cloud";

const APPEARANCE = {
  seed: 4,
  generatorVersion: 2,
  recipe: {
    silhouette: "ghost",
    paletteId: "moonlight",
    eyes: "round",
    mouth: "grin",
    accessory: "none",
  } as const,
};
const SECOND = 1000;

afterEach(async () => {
  vi.useRealTimers();
  await unmountAll();
  disposeLaunched();
});

async function visit(path: string, services: Services) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App services={services} />
    </MemoryRouter>,
  );
}

const draftOf = (source: string) =>
  LocalDraft.fresh({ language: "javascript", source }, APPEARANCE, 100).record();

async function advanceSyncDelay(): Promise<void> {
  await vi.advanceTimersByTimeAsync(SECOND);
  vi.useRealTimers();
}

describe("anonymous play", () => {
  it.each(["/", "/learn", "/battle", "/learn/wandering-skeleton"])(
    "makes no request to the online service on %s",
    async (path) => {
      const { services, requests } = await launch();
      await visit(path, services);
      await expect.element(page.getByRole("link", { name: "JS Arena" })).toBeVisible();
      await vi.waitFor(() => expect(document.querySelector("main")?.textContent).not.toBe(""));
      await new Promise((resolve) => setTimeout(resolve, 300));
      expect(requests).toEqual([]);
    },
  );
  it("offers sign-in in the page frame", async () => {
    const { services } = await launch();
    await visit("/", services);
    await expect
      .element(page.getByRole("banner").getByRole("button", { name: "Sign in with Google" }))
      .toBeVisible();
  });
  it("links to the gallery and the leaderboard from every page", async () => {
    const { services } = await launch();
    await visit("/nowhere", services);
    const navigation = page.getByRole("navigation", { name: "Main" });
    await expect
      .element(navigation.getByRole("link", { name: "Gallery" }))
      .toHaveAttribute("href", "/gallery");
    await expect
      .element(navigation.getByRole("link", { name: "Leaderboard" }))
      .toHaveAttribute("href", "/leaderboard");
  });
});

describe("pages that need no session", () => {
  const galleryPath = "/api/gallery?search=&silhouette=all&ranking=all&sort=newest";
  const GALLERY = {
    [`GET ${galleryPath}`]: () => jsonReply({ items: [entryOf()], nextCursor: null }),
  };
  it("lists published monsters at /gallery", async () => {
    const { services, requests } = await launch({ routes: GALLERY });
    await visit("/gallery", services);
    await expect.element(page.getByRole("heading", { name: "Gloom" })).toBeVisible();
    expect(requests).toEqual([`GET ${galleryPath}`]);
  });
  it("opens one published monster at /gallery/:itemId", async () => {
    const routes = { "GET /api/published/bot-1": () => jsonReply(botOf()) };
    const { services } = await launch({ routes });
    await visit("/gallery/bot-1", services);
    await expect.element(page.getByRole("heading", { name: "Gloom", level: 1 })).toBeVisible();
    await expect.element(page.getByRole("button", { name: "Start from this bot" })).toBeVisible();
  });
  it("shows the leaderboard at /leaderboard", async () => {
    const board = {
      entries: [{ displayName: "Gloom", handle: "ada", rating: 1300 }],
      nextCursor: null,
      mine: [],
    };
    const { services } = await launch({
      routes: { "GET /api/leaderboard": () => jsonReply(board) },
    });
    await visit("/leaderboard", services);
    await expect.element(page.getByRole("cell", { name: "Gloom" })).toBeVisible();
    expect(page.getByRole("heading", { name: "Your ranked bots" }).query()).toBeNull();
  });
  it("shows a signed-in player's own ranked bots on the leaderboard", async () => {
    const board = {
      entries: [],
      nextCursor: null,
      mine: [{ displayName: "Gloom", rating: 1300, rank: 2 }],
    };
    const routes = { "GET /api/leaderboard": () => jsonReply(board) };
    const { services } = await launch({ hinted: true, routes });
    await visit("/leaderboard", services);
    await page.getByRole("tab", { name: "My monsters" }).click();
    await expect.element(page.getByText("Gloom: rank 2, rating 1300")).toBeVisible();
  });
  it("shows no animation on a new page when the player asked for reduced motion", async () => {
    const { services } = await launch({ routes: GALLERY });
    await services.settings.save({ motion: "reduced" });
    await visit("/gallery", services);
    await expect.element(page.getByRole("heading", { name: "Gloom" })).toBeVisible();
    expect(document.getAnimations()).toEqual([]);
  });
});

describe("signing in", () => {
  it("restores a remembered sign-in and shows the handle in the page frame", async () => {
    const { services, requests } = await launch({ hinted: true });
    await visit("/", services);
    await expect.element(page.getByText("Handle: ada")).toBeVisible();
    expect(requests.slice(0, 2)).toEqual(["GET /api/auth/get-session", "GET /api/me"]);
  });
  it("shows the sync status as text once signed in", async () => {
    const { services } = await launch({ hinted: true });
    await visit("/", services);
    await expect.element(page.getByText("Synced")).toBeVisible();
  });
  it("announces a failed sync within one second", async () => {
    const cloud = new Cloud();
    cloud.failing = true;
    const { services } = await launch({ hinted: true, cloud });
    await visit("/", services);
    await expect.element(page.getByText("Sync failed"), { timeout: SECOND }).toBeVisible();
  });
  it("stops showing sync status after sign-out", async () => {
    const routes = { [SIGN_OUT]: () => json({ success: true }) };
    const { services } = await launch({ hinted: true, routes });
    await visit("/", services);
    await expect.element(page.getByText("Synced")).toBeVisible();
    await userEvent.click(page.getByRole("button", { name: "Sign out" }));
    await expect.element(page.getByText("Synced")).not.toBeInTheDocument();
  });
});

describe("importing what is saved in this browser", () => {
  async function withLocalDraft() {
    const launched = await launch({ hinted: true });
    await launched.services.drafts.saveBattleDraft("one", draftOf("local"));
    return launched;
  }
  it("offers the import and sends nothing until the player chooses", async () => {
    const { services, requests } = await withLocalDraft();
    await visit("/", services);
    await expect.element(page.getByRole("button", { name: "Import my progress" })).toBeVisible();
    expect(requests.some((request) => request.startsWith("PUT"))).toBe(false);
  });
  it("uploads the local draft once the player accepts", async () => {
    const { services, cloud } = await withLocalDraft();
    await visit("/", services);
    await userEvent.click(page.getByRole("button", { name: "Import my progress" }));
    await vi.waitFor(() => expect(cloud.drafts.has("battle:one")).toBe(true), {
      timeout: 5 * SECOND,
    });
  });
  it("keeps everything on this device when the player declines", async () => {
    const { services, cloud, requests } = await withLocalDraft();
    await visit("/", services);
    await userEvent.click(page.getByRole("button", { name: "Keep it in this browser only" }));
    await expect
      .element(page.getByRole("button", { name: "Import my progress" }))
      .not.toBeInTheDocument();
    expect([cloud.drafts.size, requests.some((request) => request.startsWith("PUT"))]).toEqual([
      0,
      false,
    ]);
  });
  it("sends a draft saved after sign-in without being asked again", async () => {
    const { services, cloud } = await launch({ hinted: true });
    await visit("/", services);
    await expect.element(page.getByText("Synced")).toBeVisible();
    vi.useFakeTimers();
    await services.drafts.saveBattleDraft("two", draftOf("edited"));
    await advanceSyncDelay();
    await vi.waitFor(() => expect(cloud.drafts.has("battle:two")).toBe(true), {
      timeout: 5 * SECOND,
    });
  });
  it("sends a lesson completed after sign-in", async () => {
    const { services, cloud } = await launch({ hinted: true });
    await visit("/", services);
    await expect.element(page.getByText("Synced")).toBeVisible();
    vi.useFakeTimers();
    await services.progress.markCompleted({ id: "wandering-skeleton", version: 1 }, "javascript");
    await advanceSyncDelay();
    await vi.waitFor(() => expect(cloud.progress.size).toBe(1), { timeout: 5 * SECOND });
  });
});

describe("player-facing text", () => {
  const VENDORS = /cloudflare|better auth|hono|drizzle|worker|\bd1\b|wrangler|pino|sqlite/i;
  it.each(["/", "/gallery", "/leaderboard", "/battle"])(
    "names no infrastructure vendor on %s, except on the Google sign-in button",
    async (path) => {
      const routes = {
        "GET /api/gallery": () => jsonReply({ items: [entryOf()], nextCursor: null }),
        "GET /api/leaderboard": () => jsonReply({ entries: [], nextCursor: null, mine: [] }),
      };
      const { services } = await launch({ routes });
      await visit(path, services);
      await expect.element(page.getByRole("link", { name: "JS Arena" })).toBeVisible();
      await new Promise((resolve) => setTimeout(resolve, 300));
      const shown = document.querySelector(".app")?.textContent ?? "";
      const text = shown.replaceAll("Sign in with Google", "");
      expect(text).not.toMatch(/google/i);
      expect(text).not.toMatch(VENDORS);
    },
  );
});
