import { disposeServices, specServices } from "@specs/helpers/platform/services";
import { renderInApp } from "@specs/helpers/ui/in-app";
import { unmountAll } from "@specs/helpers/ui/render";
import { CHALLENGES } from "@src/core/challenges/catalog";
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
    expect(links).toEqual(CHALLENGES.map((challenge) => `/learn/${challenge.id}`));
  });

  it("marks a lesson completed in the player's language", async () => {
    const services = await specServices();
    await services.progress.markCompleted(CHALLENGES[0], "javascript");
    await renderInApp(<LessonList />, { services });
    await expect
      .element(page.getByRole("link", { name: new RegExp(`${CHALLENGES[0].title}.*Completed`) }))
      .toBeVisible();
  });

  it("does not count a lesson completed only in another language", async () => {
    const services = await specServices();
    await services.progress.markCompleted(CHALLENGES[0], "python");
    await renderInApp(<LessonList />, { services });
    await expect.element(page.getByText("Completed")).not.toBeInTheDocument();
  });
});
