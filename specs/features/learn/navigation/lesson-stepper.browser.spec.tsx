import { javascriptLesson } from "@specs/helpers/game/lessons";
import { renderInApp } from "@specs/helpers/ui/in-app";
import { unmountAll } from "@specs/helpers/ui/render";
import { Challenges } from "@src/core/challenges/catalog";
import { TracksRegistry } from "@src/core/challenges/track-types";
import { LessonStepper } from "@src/features/learn/navigation/lesson-stepper";
import { afterEach, describe, expect, it } from "vitest";
import { page } from "vitest/browser";

afterEach(unmountAll);

const jsTrack = TracksRegistry.INSTANCE.find("js");
if (!jsTrack) {
  throw new Error("js track not found");
}
const jsLessons = Challenges.ALL.all().filter((c) => jsTrack.hasLesson(c.id));

function challengeAt(index: number) {
  const challenge = jsLessons[index];
  if (challenge === undefined) {
    throw new Error(`No lesson at ${index}`);
  }
  return challenge;
}

const allChallenges = jsLessons;
const first = challengeAt(0);
const second = challengeAt(1);
const third = challengeAt(2);
const last = challengeAt(allChallenges.length - 1);

describe("LessonStepper", () => {
  it("says which lesson of how many this is", async () => {
    await renderInApp(<LessonStepper lesson={javascriptLesson(second)} />);
    await expect.element(page.getByText(`Lesson 2 of ${allChallenges.length}`)).toBeVisible();
  });

  it("links to the previous and the next lesson", async () => {
    await renderInApp(<LessonStepper lesson={javascriptLesson(second)} />);
    await expect
      .element(page.getByRole("link", { name: `Previous: ${first.title}` }))
      .toHaveAttribute("href", `/learn/js/${first.id}`);
    await expect
      .element(page.getByRole("link", { name: `Next: ${third.title}` }))
      .toHaveAttribute("href", `/learn/js/${third.id}`);
  });

  it("has no previous lesson to link to on the first lesson", async () => {
    await renderInApp(<LessonStepper lesson={javascriptLesson(first)} />);
    await expect.element(page.getByRole("link", { name: /^Previous/ })).not.toBeInTheDocument();
  });

  it("has no next lesson to link to on the last lesson", async () => {
    await renderInApp(<LessonStepper lesson={javascriptLesson(last)} />);
    await expect.element(page.getByRole("link", { name: /^Next/ })).not.toBeInTheDocument();
  });
});
