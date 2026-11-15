import { renderInApp } from "@specs/helpers/ui/in-app";
import { unmountAll } from "@specs/helpers/ui/render";
import { Challenges } from "@src/core/challenges/catalog";
import type { Challenge } from "@src/core/challenges/types";
import { LessonStepper } from "@src/features/learn/navigation/lesson-stepper";
import { afterEach, describe, expect, it } from "vitest";
import { page } from "vitest/browser";

afterEach(unmountAll);

function challengeAt(index: number): Challenge {
  const challenge = Challenges.ALL.all()[index];
  if (challenge === undefined) {
    throw new Error(`No lesson at ${index}`);
  }
  return challenge;
}

const first = challengeAt(0);
const second = challengeAt(1);
const third = challengeAt(2);

describe("LessonStepper", () => {
  it("says which lesson of how many this is", async () => {
    await renderInApp(<LessonStepper challenge={second} />);
    await expect
      .element(page.getByText(`Lesson 2 of ${Challenges.ALL.all().length}`))
      .toBeVisible();
  });

  it("links to the previous and the next lesson", async () => {
    await renderInApp(<LessonStepper challenge={second} />);
    await expect
      .element(page.getByRole("link", { name: `Previous: ${first.title}` }))
      .toHaveAttribute("href", `/learn/${first.id}`);
    await expect
      .element(page.getByRole("link", { name: `Next: ${third.title}` }))
      .toHaveAttribute("href", `/learn/${third.id}`);
  });

  it("has no previous lesson to link to on the first lesson", async () => {
    await renderInApp(<LessonStepper challenge={first} />);
    await expect.element(page.getByRole("link", { name: /^Previous/ })).not.toBeInTheDocument();
  });

  it("has no next lesson to link to on the last lesson", async () => {
    await renderInApp(<LessonStepper challenge={third} />);
    await expect.element(page.getByRole("link", { name: /^Next/ })).not.toBeInTheDocument();
  });
});
