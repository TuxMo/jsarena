import { disposeServices, specServices } from "@specs/helpers/platform/services";
import { renderInApp } from "@specs/helpers/ui/in-app";
import { unmountAll } from "@specs/helpers/ui/render";
import { Challenges } from "@src/core/challenges/catalog";
import type { Challenge } from "@src/core/challenges/types";
import { LessonSidebar } from "@src/features/learn/navigation/lesson-sidebar";
import { afterEach, describe, expect, it } from "vitest";
import { page } from "vitest/browser";

afterEach(async () => {
  await unmountAll();
  disposeServices();
});

function challengeAt(index: number): Challenge {
  const challenge = Challenges.ALL.all()[index];
  if (challenge === undefined) {
    throw new Error(`No lesson at ${index}`);
  }
  return challenge;
}

const first = challengeAt(0);
const second = challengeAt(1);

describe("LessonSidebar", () => {
  it("lists every lesson in order with a link to it", async () => {
    const { container } = await renderInApp(<LessonSidebar currentId={first.id} />);
    const links = [...container.querySelectorAll("a")].map((link) => link.getAttribute("href"));
    expect(links).toEqual(Challenges.ALL.all().map((challenge) => `/learn/${challenge.id}`));
  });

  it("names its navigation the lessons", async () => {
    await renderInApp(<LessonSidebar currentId={first.id} />);
    await expect.element(page.getByRole("navigation", { name: "Lessons" })).toBeVisible();
  });

  it("marks the lesson being read as the current page", async () => {
    await renderInApp(<LessonSidebar currentId={second.id} />);
    await expect
      .element(page.getByRole("link", { name: second.title }))
      .toHaveAttribute("aria-current", "page");
  });

  it("marks only the current lesson as the current page", async () => {
    await renderInApp(<LessonSidebar currentId={second.id} />);
    await expect
      .element(page.getByRole("link", { name: first.title }))
      .not.toHaveAttribute("aria-current");
  });

  it("marks a lesson completed in the player's language", async () => {
    const services = await specServices();
    await services.progress.markCompleted(first, "javascript");
    await renderInApp(<LessonSidebar currentId={second.id} />, { services });
    await expect
      .element(page.getByRole("link", { name: new RegExp(`${first.title}.*Completed`) }))
      .toBeVisible();
  });

  it("marks the current lesson completed as soon as it passes", async () => {
    await renderInApp(<LessonSidebar currentId={second.id} passed />);
    await expect
      .element(page.getByRole("link", { name: new RegExp(`${second.title}.*Completed`) }))
      .toBeVisible();
  });

  it("does not count another lesson completed because the current one passed", async () => {
    await renderInApp(<LessonSidebar currentId={second.id} passed />);
    await expect.element(page.getByRole("link", { name: first.title, exact: true })).toBeVisible();
  });

  it("does not count a lesson completed only in another language", async () => {
    const services = await specServices();
    await services.progress.markCompleted(first, "python");
    await renderInApp(<LessonSidebar currentId={second.id} />, { services });
    await expect.element(page.getByText("Completed")).not.toBeInTheDocument();
  });
});
