import { javascriptLesson } from "@specs/helpers/game/lessons";
import { disposeServices } from "@specs/helpers/platform/services";
import { renderInApp } from "@specs/helpers/ui/in-app";
import { unmountAll } from "@specs/helpers/ui/render";
import { Challenges } from "@src/core/challenges/catalog";
import { Completion } from "@src/features/learn/drawer/completion";
import { afterEach, describe, expect, it, vi } from "vitest";
import { page, userEvent } from "vitest/browser";

afterEach(async () => {
  await unmountAll();
  disposeServices();
});

const [first, second, last] = Challenges.ALL.all();

describe("Completion", () => {
  it("explains the bug that was fixed", async () => {
    const lesson = javascriptLesson(first);
    await renderInApp(<Completion lesson={lesson} onBattle={vi.fn()} />);
    await expect.element(page.getByText(lesson.variant.explanation)).toBeVisible();
  });

  it("takes the fixed monster into battle", async () => {
    const onBattle = vi.fn();
    await renderInApp(<Completion lesson={javascriptLesson(first)} onBattle={onBattle} />);
    await userEvent.click(page.getByRole("button", { name: "Try in Battle" }));
    expect(onBattle).toHaveBeenCalledTimes(1);
  });

  it("links to the next lesson", async () => {
    await renderInApp(<Completion lesson={javascriptLesson(first)} onBattle={vi.fn()} />);
    await expect
      .element(page.getByRole("link", { name: `Next lesson: ${second?.title}` }))
      .toHaveAttribute("href", `/learn/${second?.id}`);
  });

  it("offers no next lesson after the last one", async () => {
    await renderInApp(<Completion lesson={javascriptLesson(last)} onBattle={vi.fn()} />);
    await expect.element(page.getByRole("link", { name: /Next lesson/ })).not.toBeInTheDocument();
  });
});
