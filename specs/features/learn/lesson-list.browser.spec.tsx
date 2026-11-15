import { disposeServices, specServices } from "@specs/helpers/platform/services";
import { renderInApp } from "@specs/helpers/ui/in-app";
import { unmountAll } from "@specs/helpers/ui/render";
import { Challenges } from "@src/core/challenges/catalog";
import { LessonList } from "@src/features/learn/lesson-list";
import { afterEach, describe, expect, it } from "vitest";
import { page } from "vitest/browser";

afterEach(async () => {
  await unmountAll();
  disposeServices();
});

describe("LessonList", () => {
  it("lists every lesson in order with a link to it", async () => {
    const { container } = await renderInApp(<LessonList />);
    const links = [...container.querySelectorAll("ol a")].map((link) => link.getAttribute("href"));
    expect(links).toEqual(Challenges.ALL.all().map((challenge) => `/learn/${challenge.id}`));
  });

  it("marks a lesson completed in the player's language", async () => {
    const services = await specServices();
    await services.progress.markCompleted(Challenges.ALL.all()[0], "javascript");
    await renderInApp(<LessonList />, { services });
    await expect
      .element(
        page.getByRole("link", { name: new RegExp(`${Challenges.ALL.all()[0].title}.*Completed`) }),
      )
      .toBeVisible();
  });

  it("does not count a lesson completed only in another language", async () => {
    const services = await specServices();
    await services.progress.markCompleted(Challenges.ALL.all()[0], "python");
    await renderInApp(<LessonList />, { services });
    await expect.element(page.getByText("Completed")).not.toBeInTheDocument();
  });

  it("invites the player to start with the first lesson", async () => {
    await renderInApp(<LessonList />);
    await expect
      .element(page.getByRole("link", { name: "Continue: The Wandering Skeleton" }))
      .toHaveAttribute("href", "/learn/wandering-skeleton");
  });

  it("continues with the first lesson not completed yet", async () => {
    const services = await specServices();
    await services.progress.markCompleted(Challenges.ALL.all()[0], "javascript");
    await renderInApp(<LessonList />, { services });
    await expect
      .element(page.getByRole("link", { name: "Continue: The Endless Patrol" }))
      .toHaveAttribute("href", "/learn/endless-patrol");
  });

  it("has nothing to continue once every lesson is completed", async () => {
    const services = await specServices();
    for (const challenge of Challenges.ALL.all()) {
      await services.progress.markCompleted(challenge, "javascript");
    }
    await renderInApp(<LessonList />, { services });
    await expect.element(page.getByText(`3 of 3 lessons completed`)).toBeVisible();
    await expect.element(page.getByRole("link", { name: /^Continue/ })).not.toBeInTheDocument();
  });

  it("shows how many lessons are completed", async () => {
    const services = await specServices();
    await services.progress.markCompleted(Challenges.ALL.all()[0], "javascript");
    await renderInApp(<LessonList />, { services });
    await expect.element(page.getByText("1 of 3 lessons completed")).toBeVisible();
    await expect
      .element(page.getByRole("progressbar", { name: "1 of 3 lessons completed" }))
      .toHaveAttribute("value", "1");
  });

  it("marks the lesson to continue with as next up", async () => {
    await renderInApp(<LessonList />);
    await expect
      .element(page.getByRole("link", { name: /The Wandering Skeleton.*Next up/ }))
      .toBeVisible();
  });
});
