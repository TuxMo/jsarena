import { disposeServices, specServices } from "@specs/helpers/platform/services";
import { renderInApp } from "@specs/helpers/ui/in-app";
import { unmountAll } from "@specs/helpers/ui/render";
import { Challenges } from "@src/core/challenges/catalog";
import { TracksRegistry } from "@src/core/challenges/track-types";
import type { Challenge } from "@src/core/challenges/types";
import { LessonSidebar } from "@src/features/learn/navigation/lesson-sidebar";
import { afterEach, describe, expect, it } from "vitest";
import { page } from "vitest/browser";

afterEach(async () => {
  await unmountAll();
  disposeServices();
});

const jsTrack = TracksRegistry.INSTANCE.find("js");
if (!jsTrack) {
  throw new Error("js track not found");
}
const allChallenges = Challenges.createAll().all();
const jsLessons = allChallenges.filter((c) => jsTrack.hasLesson(c.id));

function challengeAt(index: number): Challenge {
  const challenge = jsLessons[index];
  if (challenge === undefined) {
    throw new Error(`No lesson at ${index}`);
  }
  return challenge;
}

const first = challengeAt(0);
const second = challengeAt(1);

describe("LessonSidebar", () => {
  it("lists every lesson in order with a link to it", async () => {
    const { container } = await renderInApp(<LessonSidebar currentId={first.id} trackId="js" />);
    const links = [...container.querySelectorAll("a")].map((link) => link.getAttribute("href"));
    expect(links).toEqual(jsLessons.map((challenge) => `/learn/js/${challenge.id}`));
  });

  it("names its navigation the lessons", async () => {
    await renderInApp(<LessonSidebar currentId={first.id} trackId="js" />);
    await expect.element(page.getByRole("navigation", { name: "Lessons" })).toBeVisible();
  });

  it("titles the lesson rail consistently across tracks", async () => {
    await renderInApp(<LessonSidebar currentId={first.id} trackId="js" />);
    await expect.element(page.getByText("Lessons", { exact: true })).toBeVisible();
  });

  it("marks the lesson being read as the current page", async () => {
    await renderInApp(<LessonSidebar currentId={second.id} trackId="js" />);
    await expect
      .element(page.getByRole("link", { name: second.title }))
      .toHaveAttribute("aria-current", "page");
  });

  it("marks only the current lesson as the current page", async () => {
    await renderInApp(<LessonSidebar currentId={second.id} trackId="js" />);
    await expect
      .element(page.getByRole("link", { name: first.title }))
      .not.toHaveAttribute("aria-current");
  });

  it("marks a lesson completed in the player's language", async () => {
    const services = await specServices();
    await services.progress.markCompleted(first, "javascript");
    await renderInApp(<LessonSidebar currentId={second.id} trackId="js" />, { services });
    await expect
      .element(page.getByRole("link", { name: new RegExp(`${first.title}.*Completed`) }))
      .toBeVisible();
  });

  it("marks the current lesson completed as soon as it passes", async () => {
    await renderInApp(<LessonSidebar currentId={second.id} trackId="js" passed />);
    await expect
      .element(page.getByRole("link", { name: new RegExp(`${second.title}.*Completed`) }))
      .toBeVisible();
  });

  it("does not count another lesson completed because the current one passed", async () => {
    await renderInApp(<LessonSidebar currentId={second.id} trackId="js" passed />);
    await expect.element(page.getByRole("link", { name: first.title, exact: true })).toBeVisible();
  });

  it("does not count a lesson completed only in another language", async () => {
    const services = await specServices();
    await services.progress.markCompleted(first, "python");
    await renderInApp(<LessonSidebar currentId={second.id} trackId="js" />, { services });
    await expect.element(page.getByText("Completed")).not.toBeInTheDocument();
  });

  it("renders no lesson navigation for an unknown track", async () => {
    await renderInApp(<LessonSidebar currentId={first.id} trackId="missing" />);
    await expect.element(page.getByRole("navigation", { name: "Lessons" })).not.toBeInTheDocument();
  });
});
