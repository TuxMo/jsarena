import {
  entryOf,
  failureReply,
  jsonReply,
  type Recording,
  recordingClient,
} from "@specs/features/gallery/fixtures/bots";
import { disposeServices } from "@specs/helpers/platform/services";
import { renderInApp } from "@specs/helpers/ui/in-app";
import { unmountAll } from "@specs/helpers/ui/render";
import { Anonymous } from "@src/app/account/session/state";
import { GalleryBrowser } from "@src/features/gallery/browse/gallery-browser";
import { afterEach, describe, expect, it } from "vitest";
import { page, userEvent } from "vitest/browser";

afterEach(async () => {
  await unmountAll();
  disposeServices();
});

const pageOf = (items: unknown[], nextCursor: string | null = null) =>
  jsonReply({ items, nextCursor });

async function open(recording: Recording) {
  return renderInApp(<GalleryBrowser client={recording.client} />);
}

const signedOut = new Anonymous();
const DEFAULT_PATH = "/api/gallery?search=&silhouette=all&ranking=all&sort=newest";

describe("GalleryBrowser", () => {
  it("uses dense landscape cards for published monsters", async () => {
    const { container } = await open(recordingClient(() => pageOf([entryOf()])));
    await expect.element(page.getByRole("heading", { name: "Gloom" })).toBeVisible();
    const bounds = container.querySelector(".gallery-entry")?.getBoundingClientRect();
    const portrait = container.querySelector(".gallery-entry-portrait")?.getBoundingClientRect();
    expect(bounds?.height ?? 0).toBeGreaterThan(120);
    expect(bounds?.height ?? 0).toBeLessThanOrEqual(192);
    expect(portrait?.width ?? 0).toBeGreaterThanOrEqual(160);
  });

  it("lists published monsters without a session", async () => {
    const recording = recordingClient(() => pageOf([entryOf()]), signedOut);
    await open(recording);
    await expect.element(page.getByRole("heading", { name: "Gloom" })).toBeVisible();
    expect(recording.requests[0]?.path).toContain("/api/gallery?search=");
  });

  it("reloads from the first page when discovery controls change", async () => {
    const recording = recordingClient(() => pageOf([entryOf()]));
    await open(recording);
    await userEvent.fill(page.getByRole("searchbox", { name: "Search monsters" }), "crypt");
    await userEvent.click(page.getByRole("radio", { name: "ghost" }));
    await userEvent.click(page.getByLabelText(/^Competitive status:/).element());
    await userEvent.click(page.getByRole("option", { name: "Unranked" }));
    await userEvent.click(page.getByLabelText(/^Sort by:/).element());
    await userEvent.click(page.getByRole("option", { name: "Highest rated" }));
    const path = recording.requests.at(-1)?.path ?? "";
    expect(path).toContain("search=crypt");
    expect(path).toContain("silhouette=ghost");
    expect(path).toContain("ranking=unranked");
    expect(path).toContain("sort=rating");
    expect(path).not.toContain("cursor=");
  });

  it("filters from the visual silhouette choices", async () => {
    const recording = recordingClient(() => pageOf([entryOf()]));
    await open(recording);
    const choices = page.getByRole("radiogroup", { name: "Visual silhouette filters" });
    expect(choices.getByRole("radio").elements()).toHaveLength(5);
    await userEvent.click(choices.getByRole("radio", { name: "ghost" }));
    expect(recording.requests.at(-1)?.path).toContain("silhouette=ghost");
  });

  it("keeps the compact silhouette select bound to the same discovery state", async () => {
    const recording = recordingClient(() => pageOf([entryOf()]));
    await page.viewport(800, 600);
    await open(recording);
    await userEvent.click(page.getByLabelText(/^Silhouette:/).element());
    await userEvent.click(page.getByRole("option", { name: "Imp" }));
    await expect.poll(() => recording.requests.at(-1)?.path).toContain("silhouette=imp");
  });

  it("shows the owner's handle and the first-published date on each entry", async () => {
    await open(recordingClient(() => pageOf([entryOf()])));
    await expect.element(page.getByText("by ada")).toBeVisible();
    await expect.element(page.getByText("First published Oct 31, 2026")).toBeVisible();
  });

  it("labels the truthful unverified competitive state and current rating", async () => {
    await open(recordingClient(() => pageOf([entryOf()])));
    const list = page.getByRole("list", { name: "Published monsters" });
    await expect.element(list.getByText("Unranked")).toBeVisible();
    await expect.element(page.getByText("Rating 1234")).toBeVisible();
  });

  it("shows verified competitive facts for a ranked current revision", async () => {
    const ranked = entryOf({ ranked: true, verifiedWins: 7, verifiedMatches: 12 });
    await open(recordingClient(() => pageOf([ranked])));
    const list = page.getByRole("list", { name: "Published monsters" });
    await expect.element(list.getByText("Ranked")).toBeVisible();
    await expect.element(page.getByText("7 verified wins · 12 verified matches")).toBeVisible();
  });

  it("shows the owner's description when one was provided", async () => {
    await open(recordingClient(() => pageOf([entryOf()])));
    await expect.element(page.getByText("Waits beside the exit.")).toBeVisible();
  });

  it("adds no empty description to an undescribed entry", async () => {
    const { container } = await open(recordingClient(() => pageOf([entryOf({ description: "" })])));
    await expect.element(page.getByRole("heading", { name: "Gloom" })).toBeVisible();
    expect(container.querySelectorAll(".gallery-entry p")).toHaveLength(2);
  });

  it("links each entry to its bot page", async () => {
    await open(recordingClient(() => pageOf([entryOf({ id: "bot-1" })])));
    const link = page.getByRole("link", { name: "View Gloom" });
    await expect.element(link).toHaveAttribute("href", "/gallery/bot-1");
  });

  it("draws every monster from a local data image and requests no other image", async () => {
    const { container } = await open(
      recordingClient(() => pageOf([entryOf(), entryOf({ id: "b2" })])),
    );
    await expect.element(page.getByRole("heading", { name: "Gloom" }).first()).toBeVisible();
    const sources = [...container.querySelectorAll("img")].map((image) => image.src);
    expect([sources.length, sources.every((source) => source.startsWith("data:"))]).toEqual([
      12,
      true,
    ]);
  });

  it("shows a forked-from link on a forked entry", async () => {
    const forkedFrom = { link: { itemId: "bot-0", handle: "bob" } };
    await open(recordingClient(() => pageOf([entryOf({ forkedFrom })])));
    await expect.element(page.getByRole("link", { name: "Forked from bob" })).toBeVisible();
  });

  it("shows plain text when the fork source is no longer available", async () => {
    const forkedFrom = { unavailable: true };
    await open(recordingClient(() => pageOf([entryOf({ forkedFrom })])));
    await expect
      .element(page.getByText("forked from a bot that is no longer available"))
      .toBeVisible();
  });

  it("says nothing is published and offers no retry when the gallery is empty", async () => {
    await open(recordingClient(() => pageOf([])));
    await expect.element(page.getByText("No monsters are published yet.")).toBeVisible();
    expect(page.getByRole("button", { name: "Try again" }).elements()).toHaveLength(0);
  });

  it("distinguishes no matching results from an empty gallery", async () => {
    await open(recordingClient(() => pageOf([])));
    await userEvent.fill(page.getByRole("searchbox", { name: "Search monsters" }), "nowhere");
    await expect
      .element(page.getByText("No published monsters match these controls."))
      .toBeVisible();
  });

  it("explains the failure and offers a retry that loads the list", async () => {
    let healthy = false;
    const recording = recordingClient(() =>
      healthy ? pageOf([entryOf()]) : failureReply("db.failed"),
    );
    await open(recording);
    await expect
      .element(page.getByText("The published monsters could not be loaded."))
      .toBeVisible();
    healthy = true;
    await userEvent.click(page.getByRole("button", { name: "Try again" }));
    await expect.element(page.getByRole("heading", { name: "Gloom" })).toBeVisible();
    expect(page.getByRole("alert").elements()).toHaveLength(0);
  });

  it("reports an unreachable service in plain words", async () => {
    await open(recordingClient(() => Promise.reject(new TypeError("offline"))));
    await expect
      .element(page.getByText("The online service could not be reached. Play continues locally."))
      .toBeVisible();
  });

  it("asks for the next page with its cursor when asked to show more", async () => {
    const recording = recordingClient((path) =>
      path === DEFAULT_PATH
        ? pageOf([entryOf({ id: "a", displayName: "First" })], "c1")
        : pageOf([entryOf({ id: "b", displayName: "Second" })]),
    );
    await open(recording);
    await userEvent.click(page.getByRole("button", { name: "Show more monsters" }));
    await expect.element(page.getByRole("heading", { name: "Second" })).toBeVisible();
    expect(recording.requests.map((request) => request.path)).toEqual([
      DEFAULT_PATH,
      `${DEFAULT_PATH}&cursor=c1`,
    ]);
  });

  it("keeps earlier pages visible when a later page fails, then retries that page", async () => {
    let healthy = false;
    const recording = recordingClient((path) => {
      if (path === DEFAULT_PATH) {
        return pageOf([entryOf({ displayName: "First" })], "c1");
      }
      return healthy
        ? pageOf([entryOf({ id: "b", displayName: "Second" })])
        : failureReply("db.failed");
    });
    await open(recording);
    await userEvent.click(page.getByRole("button", { name: "Show more monsters" }));
    await expect.element(page.getByRole("alert")).toBeVisible();
    await expect.element(page.getByRole("heading", { name: "First" })).toBeVisible();
    healthy = true;
    await userEvent.click(page.getByRole("button", { name: "Try again" }));
    await expect.element(page.getByRole("heading", { name: "Second" })).toBeVisible();
    expect(recording.requests.at(-1)?.path).toBe(`${DEFAULT_PATH}&cursor=c1`);
  });

  it("ignores a late answer to a request made for an earlier client", async () => {
    const late = Promise.withResolvers<Response>();
    const earlier = recordingClient(() => late.promise);
    const later = recordingClient(() => pageOf([entryOf({ displayName: "Current" })]));
    const { rerender } = await renderInApp(<GalleryBrowser client={earlier.client} />);
    await rerender(<GalleryBrowser client={later.client} />);
    late.resolve(pageOf([entryOf({ displayName: "Stale" })]));
    await expect.element(page.getByRole("heading", { name: "Current" })).toBeVisible();
    expect(page.getByRole("heading", { name: "Stale" }).elements()).toHaveLength(0);
  });

  it("offers no show-more control on the last page", async () => {
    await open(recordingClient(() => pageOf([entryOf()])));
    await expect.element(page.getByRole("heading", { name: "Gloom" })).toBeVisible();
    expect(page.getByRole("button", { name: "Show more monsters" }).elements()).toHaveLength(0);
  });
});
