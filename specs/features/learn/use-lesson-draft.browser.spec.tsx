import { specController } from "@specs/helpers/game/draft-controller";
import { javascriptLesson } from "@specs/helpers/game/lessons";
import { disposeServices, specServices } from "@specs/helpers/platform/services";
import { renderInApp } from "@specs/helpers/ui/in-app";
import { unmountAll } from "@specs/helpers/ui/render";
import type { DraftController } from "@src/app/use-draft";
import {
  type LessonDraft,
  type Replacement,
  useLessonDraft,
  useReplacement,
} from "@src/features/learn/use-lesson-draft";
import { act } from "react";
import { useLocation } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(async () => {
  await unmountAll();
  disposeServices();
});

const lesson = javascriptLesson();

type DraftProbe = { current?: LessonDraft; location?: string; state?: unknown };

function DraftHarness({ probe }: { readonly probe: DraftProbe }) {
  probe.current = useLessonDraft(lesson);
  const location = useLocation();
  probe.location = location.pathname + location.search;
  probe.state = location.state;
  return null;
}

describe("useLessonDraft", () => {
  it("starts from the lesson's starter code in its language", async () => {
    const probe: DraftProbe = {};
    await renderInApp(<DraftHarness probe={probe} />);
    await expect
      .poll(() => probe.current?.controller?.draft.strategy)
      .toEqual({
        language: "javascript",
        source: lesson.variant.starter,
      });
  });

  it("carries the strategy into a new battle draft and goes to the pit", async () => {
    const services = await specServices();
    const probe: DraftProbe = {};
    await renderInApp(<DraftHarness probe={probe} />, { services });
    await expect.poll(() => probe.current?.controller).toBeDefined();
    await act(async () => probe.current?.tryInBattle());
    const draftId = new URLSearchParams((probe.location ?? "").split("?")[1]).get("draft") ?? "";
    expect([
      probe.location?.startsWith("/battle?"),
      probe.location?.endsWith(`from=${lesson.challenge.id}`),
      (await services.drafts.battleDraft(draftId))?.strategy.source,
      (probe.state as { draft?: unknown } | null)?.draft !== undefined,
    ]).toEqual([true, true, lesson.variant.starter, true]);
  });

  it("makes only one battle draft when Try in Battle is pressed twice quickly", async () => {
    const services = await specServices();
    const save = vi.spyOn(services.drafts, "saveBattleDraft");
    const probe: DraftProbe = {};
    await renderInApp(<DraftHarness probe={probe} />, { services });
    await expect.poll(() => probe.current?.controller).toBeDefined();
    await act(async () => {
      await Promise.all([probe.current?.tryInBattle(), probe.current?.tryInBattle()]);
    });
    expect(save).toHaveBeenCalledTimes(1);
  });
});

type ReplacementProbe = { current?: Replacement };

function ReplacementHarness({
  controller,
  probe,
}: {
  readonly controller: DraftController;
  readonly probe: ReplacementProbe;
}) {
  probe.current = useReplacement(controller, lesson.variant);
  return null;
}

function replacement(probe: ReplacementProbe): Replacement {
  return probe.current as Replacement;
}

describe("useReplacement", () => {
  it("waits for confirmation before replacing the code with the solution", async () => {
    const controller = specController();
    const probe: ReplacementProbe = {};
    await renderInApp(<ReplacementHarness controller={controller} probe={probe} />);
    await act(async () => replacement(probe).ask("solution"));
    const asked = replacement(probe).pending;
    await act(async () => replacement(probe).confirm());
    expect([asked, replacement(probe).pending]).toEqual(["solution", undefined]);
    expect(controller.replace).toHaveBeenCalledWith(lesson.variant.solution);
  });

  it("resets to the starter code when confirmed", async () => {
    const controller = specController();
    const probe: ReplacementProbe = {};
    await renderInApp(<ReplacementHarness controller={controller} probe={probe} />);
    await act(async () => replacement(probe).ask("reset"));
    await act(async () => replacement(probe).confirm());
    expect(controller.replace).toHaveBeenCalledWith(lesson.variant.starter);
  });

  it("keeps the code when the player changes their mind", async () => {
    const controller = specController();
    const probe: ReplacementProbe = {};
    await renderInApp(<ReplacementHarness controller={controller} probe={probe} />);
    await act(async () => replacement(probe).ask("reset"));
    await act(async () => replacement(probe).cancel());
    expect(replacement(probe).pending).toBeUndefined();
    expect(controller.replace).not.toHaveBeenCalled();
  });
});
