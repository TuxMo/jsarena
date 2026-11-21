import { renderInApp } from "@specs/helpers/ui/in-app";
import { unmountAll } from "@specs/helpers/ui/render";
import { LessonListEntry } from "@src/features/learn/entry/list";
import { afterEach, describe, expect, it } from "vitest";
import { page } from "vitest/browser";

afterEach(unmountAll);

describe("LessonListEntry", () => {
  it("renders no list without a track route parameter", async () => {
    await renderInApp(<LessonListEntry />);
    await expect.element(page.getByRole("list", { name: "Lessons" })).not.toBeInTheDocument();
  });
});
