import { javascriptLesson } from "@specs/helpers/game/lessons";
import { renderInApp } from "@specs/helpers/ui/in-app";
import { unmountAll } from "@specs/helpers/ui/render";
import { LessonGoal } from "@src/features/learn/lesson-goal";
import { afterEach, describe, expect, it, vi } from "vitest";
import { page, userEvent } from "vitest/browser";

afterEach(unmountAll);

const lesson = javascriptLesson();

describe("LessonGoal", () => {
  it("names the lesson and states its goal", async () => {
    await renderInApp(<LessonGoal lesson={lesson} listOpen onToggleList={vi.fn()} />);
    await expect
      .element(page.getByRole("heading", { level: 1, name: lesson.challenge.title }))
      .toBeVisible();
    await expect.element(page.getByText(lesson.challenge.goal, { exact: true })).toBeVisible();
  });

  it("says where the lesson is in the course", async () => {
    await renderInApp(<LessonGoal lesson={lesson} listOpen onToggleList={vi.fn()} />);
    await expect.element(page.getByText(/^Lesson 1 of \d+$/)).toBeVisible();
  });

  it("links directly to the next lesson", async () => {
    await renderInApp(<LessonGoal lesson={lesson} listOpen={false} onToggleList={vi.fn()} />);
    await expect
      .element(page.getByRole("link", { name: "Next lesson: The Lexical Specter" }))
      .toHaveAttribute("href", "/learn/js/lexical-specter");
  });

  it("offers to hide the lesson list while it is shown", async () => {
    await renderInApp(<LessonGoal lesson={lesson} listOpen onToggleList={vi.fn()} />);
    await expect
      .element(page.getByRole("button", { name: "Lessons" }))
      .toHaveAttribute("aria-expanded", "true");
  });

  it("offers to show the lesson list while it is hidden", async () => {
    await renderInApp(<LessonGoal lesson={lesson} listOpen={false} onToggleList={vi.fn()} />);
    await expect
      .element(page.getByRole("button", { name: "Lessons" }))
      .toHaveAttribute("aria-expanded", "false");
  });

  it("asks to toggle the lesson list when the button is pressed", async () => {
    const onToggleList = vi.fn();
    await renderInApp(<LessonGoal lesson={lesson} listOpen onToggleList={onToggleList} />);
    await userEvent.click(page.getByRole("button", { name: "Lessons" }));
    expect(onToggleList).toHaveBeenCalledTimes(1);
  });
});
