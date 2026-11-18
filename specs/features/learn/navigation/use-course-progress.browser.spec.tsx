import { disposeServices, specServices } from "@specs/helpers/platform/services";
import { renderInApp } from "@specs/helpers/ui/in-app";
import { unmountAll } from "@specs/helpers/ui/render";
import { Challenges } from "@src/core/challenges/catalog";
import { useCourseProgress } from "@src/features/learn/navigation/use-course-progress";
import { afterEach, describe, expect, it } from "vitest";
import { page } from "vitest/browser";

afterEach(async () => {
  await unmountAll();
  disposeServices();
});

function Probe() {
  return <p>{`done: ${useCourseProgress().doneCount()}`}</p>;
}

describe("useCourseProgress", () => {
  it("starts with nothing completed", async () => {
    await renderInApp(<Probe />);
    await expect.element(page.getByText("done: 0")).toBeVisible();
  });

  it("reads the completed lessons from the saved progress", async () => {
    const services = await specServices();
    await services.progress.markCompleted(Challenges.createAll().all()[0], "javascript");
    await renderInApp(<Probe />, { services });
    await expect.element(page.getByText("done: 1")).toBeVisible();
  });
});
