import { disposeServices, specServices } from "@specs/helpers/platform/services";
import { renderInApp } from "@specs/helpers/ui/in-app";
import { unmountAll } from "@specs/helpers/ui/render";
import { Challenges } from "@src/core/challenges/catalog";
import { TrackChallenges } from "@src/core/challenges/track-catalog";
import { TracksRegistry } from "@src/core/challenges/track-types";
import { TrackSelector } from "@src/features/learn/track-selector";
import { afterEach, describe, expect, it } from "vitest";
import { page } from "vitest/browser";

afterEach(async () => {
  await unmountAll();
  disposeServices();
});

describe("TrackSelector", () => {
  it("loads its three-column desktop composition directly", async () => {
    const { container } = await renderInApp(<TrackSelector />);
    const list = container.querySelector(".track-list");
    expect(getComputedStyle(list as Element).gridTemplateColumns.split(" ")).toHaveLength(3);
  });

  it("offers an explicit start action for every untouched track", async () => {
    await renderInApp(<TrackSelector />);
    await expect.element(page.getByRole("link", { name: "Start JavaScript" })).toBeVisible();
    await expect.element(page.getByRole("link", { name: "Start Algorithms" })).toBeVisible();
    await expect.element(page.getByRole("link", { name: "Start Bot Building" })).toBeVisible();
  });

  it("gives every track a procedural monster guide", async () => {
    await renderInApp(<TrackSelector />);
    await expect.element(page.getByRole("img", { name: /^JavaScript:/ })).toBeVisible();
    await expect.element(page.getByRole("img", { name: /^Algorithms:/ })).toBeVisible();
    await expect.element(page.getByRole("img", { name: /^Bot Building:/ })).toBeVisible();
  });

  it("grounds every track guide on an illuminated arena seal", async () => {
    const { container } = await renderInApp(<TrackSelector />);
    const cards = [...container.querySelectorAll(".track-card")];
    expect(cards.every((card) => getComputedStyle(card, "::before").content !== "none")).toBe(true);
    expect(
      cards.every(
        (card) =>
          card.querySelector(".monster-portrait") instanceof HTMLElement &&
          getComputedStyle(card.querySelector(".monster-portrait") as HTMLElement).zIndex === "1",
      ),
    ).toBe(true);
  });

  it("recommends resuming the first incomplete lesson", async () => {
    const services = await specServices();
    const first = Challenges.createAll().all()[0];
    if (!first) {
      throw new Error("No first challenge");
    }
    await services.progress.markCompleted(first, "javascript");
    await renderInApp(<TrackSelector />, { services });
    await expect
      .element(page.getByRole("link", { name: "Continue learning: JavaScript" }))
      .toHaveAttribute("href", "/learn/js/lexical-specter");
    await expect.element(page.getByText("The Lexical Specter")).toBeVisible();
    await expect.element(page.getByText("1 of 14 lessons completed")).toBeVisible();
    await expect.element(page.getByText("1 lesson completed")).toBeVisible();
    await expect.element(page.getByText("1 of 3 tracks explored")).toBeVisible();
    expect(document.querySelectorAll(".continue-learning .monster-portrait")).toHaveLength(1);
    await expect.element(page.getByRole("link", { name: "Continue JavaScript" })).toBeVisible();
  });

  it("offers review after every lesson in a track is complete", async () => {
    const services = await specServices();
    const track = TracksRegistry.INSTANCE.find("js");
    if (!track) {
      throw new Error("No JavaScript track");
    }
    for (const challenge of new TrackChallenges(track).all()) {
      await services.progress.markCompleted(challenge, "javascript");
    }
    await renderInApp(<TrackSelector />, { services });
    await expect.element(page.getByRole("link", { name: "Review JavaScript" })).toBeVisible();
  });

  it("summarizes multiple completed lessons with plural copy", async () => {
    const services = await specServices();
    const lessons = Challenges.createAll().all().slice(0, 2);
    for (const lesson of lessons) {
      await services.progress.markCompleted(lesson, "javascript");
    }
    await renderInApp(<TrackSelector />, { services });
    await expect.element(page.getByText("2 lessons completed")).toBeVisible();
  });
});
