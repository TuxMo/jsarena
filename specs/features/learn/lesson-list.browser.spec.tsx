import { disposeServices, specServices } from "@specs/helpers/platform/services";
import { renderInApp } from "@specs/helpers/ui/in-app";
import { unmountAll } from "@specs/helpers/ui/render";
import { Challenges } from "@src/core/challenges/catalog";
import { TracksRegistry } from "@src/core/challenges/track-types";
import { LessonList } from "@src/features/learn/lesson-list";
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
const firstLesson = jsLessons[0];
if (!firstLesson) {
  throw new Error("No first lesson");
}
const secondLesson = jsLessons[1];
if (!secondLesson) {
  throw new Error("No second lesson");
}

describe("LessonList", () => {
  it("renders no course for an unknown track", async () => {
    const { container } = await renderInApp(<LessonList trackId="unknown" />);
    expect(container.querySelector(".lesson-list")).toBeNull();
  });

  it("lists every lesson in order with a link to it", async () => {
    const { container } = await renderInApp(<LessonList trackId="js" />);
    const links = [...container.querySelectorAll("ol a")].map((link) => link.getAttribute("href"));
    expect(links).toEqual(jsLessons.map((challenge) => `/learn/js/${challenge.id}`));
    await expect.element(page.getByRole("heading", { level: 1, name: "JavaScript" })).toBeVisible();
    await expect.element(page.getByRole("heading", { level: 2, name: "JavaScript" })).toBeVisible();
  });

  it("marks a lesson completed in the player's language", async () => {
    const services = await specServices();
    await services.progress.markCompleted(firstLesson, "javascript");
    await renderInApp(<LessonList trackId="js" />, { services });
    await expect
      .element(page.getByRole("link", { name: new RegExp(`${firstLesson.title}.*Completed`) }))
      .toBeVisible();
  });

  it("does not count a lesson completed only in another language", async () => {
    const services = await specServices();
    await services.progress.markCompleted(firstLesson, "python");
    await renderInApp(<LessonList trackId="js" />, { services });
    await expect.element(page.getByText("Completed")).not.toBeInTheDocument();
  });

  it("invites the player to start with the first lesson", async () => {
    await renderInApp(<LessonList trackId="js" />);
    await expect
      .element(page.getByRole("link", { name: `Continue: ${firstLesson.title}` }))
      .toHaveAttribute("href", `/learn/js/${firstLesson.id}`);
  });

  it("continues with the first lesson not completed yet", async () => {
    const services = await specServices();
    await services.progress.markCompleted(firstLesson, "javascript");
    await renderInApp(<LessonList trackId="js" />, { services });
    await expect
      .element(page.getByRole("link", { name: `Continue: ${secondLesson.title}` }))
      .toHaveAttribute("href", `/learn/js/${secondLesson.id}`);
  });

  it("has nothing to continue once every lesson is completed", async () => {
    const services = await specServices();
    for (const challenge of jsLessons) {
      await services.progress.markCompleted(challenge, "javascript");
    }
    await renderInApp(<LessonList trackId="js" />, { services });
    await expect
      .element(page.getByText(`${jsLessons.length} of ${jsLessons.length} lessons completed`))
      .toBeVisible();
    await expect.element(page.getByRole("link", { name: /^Continue/ })).not.toBeInTheDocument();
  });

  it("shows how many lessons are completed", async () => {
    const services = await specServices();
    await services.progress.markCompleted(firstLesson, "javascript");
    await renderInApp(<LessonList trackId="js" />, { services });
    await expect
      .element(page.getByText(`1 of ${jsLessons.length} lessons completed`))
      .toBeVisible();
    await expect
      .element(
        page.getByRole("progressbar", { name: `1 of ${jsLessons.length} lessons completed` }),
      )
      .toHaveAttribute("value", "1");
  });

  it("shows the track's procedural monster guide", async () => {
    await renderInApp(<LessonList trackId="js" />);
    await expect.element(page.getByRole("img", { name: /^JavaScript:/ })).toBeVisible();
  });

  it("gives every lesson a deterministic procedural guide", async () => {
    const { container } = await renderInApp(<LessonList trackId="js" />);
    const guides = container.querySelectorAll(".lesson-card .monster-portrait");
    expect(guides).toHaveLength(jsLessons.length);
    const firstGuide = guides[0]?.querySelector("img")?.getBoundingClientRect();
    const firstCopy = container.querySelector(".lesson-copy")?.getBoundingClientRect();
    expect(firstGuide?.right).toBeLessThanOrEqual(firstCopy?.left ?? 0);
    await expect
      .element(page.getByRole("img", { name: new RegExp(`^${firstLesson.title} guide:`) }))
      .toBeVisible();
  });

  it("marks the lesson to continue with as next up", async () => {
    await renderInApp(<LessonList trackId="js" />);
    await expect
      .element(page.getByRole("link", { name: new RegExp(`${firstLesson.title}.*Next up`) }))
      .toBeVisible();
  });

  it("gives every lesson a truthful action", async () => {
    await renderInApp(<LessonList trackId="js" />);
    await expect
      .element(page.getByRole("link", { name: new RegExp(`${firstLesson.title}.*Continue`) }))
      .toBeVisible();
    await expect
      .element(page.getByRole("link", { name: new RegExp(`${secondLesson.title}.*Start`) }))
      .toBeVisible();
  });

  it("keeps track and next-lesson navigation below the timeline", async () => {
    const { container } = await renderInApp(<LessonList trackId="js" />);
    const footer = container.querySelector(".track-footer");
    expect(footer?.textContent).toContain("Tracks");
    expect(footer?.textContent).toContain(`Next: ${firstLesson.title}`);
  });

  it("offers review for a completed lesson", async () => {
    const services = await specServices();
    await services.progress.markCompleted(firstLesson, "javascript");
    await renderInApp(<LessonList trackId="js" />, { services });
    await expect
      .element(page.getByRole("link", { name: new RegExp(`${firstLesson.title}.*Review`) }))
      .toBeVisible();
  });
});
