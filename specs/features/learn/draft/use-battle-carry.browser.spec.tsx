import { javascriptLesson } from "@specs/helpers/game/lessons";
import { disposeServices, specServices } from "@specs/helpers/platform/services";
import { renderInApp } from "@specs/helpers/ui/in-app";
import { unmountAll } from "@specs/helpers/ui/render";
import { LocalDraft } from "@src/core/storage/draft";
import type { LessonCarry } from "@src/features/learn/draft/battle-carry";
import { useBattleCarry } from "@src/features/learn/draft/use-battle-carry";
import { act } from "react";
import { useLocation } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(async () => {
  await unmountAll();
  disposeServices();
});
const lesson = javascriptLesson();
const draft = LocalDraft.fresh(
  { language: "javascript", source: lesson.variant.starter },
  {
    seed: 1,
    generatorVersion: 2,
    recipe: {
      silhouette: "ghost",
      paletteId: "moonlight",
      eyes: "round",
      mouth: "grin",
      accessory: "none",
    } as const,
  },
  1,
).record();
type CarryProbe = { current?: LessonCarry; location?: string; state?: unknown };
function CarryHarness({ probe }: { readonly probe: CarryProbe }) {
  probe.current = useBattleCarry();
  const location = useLocation();
  probe.location = location.pathname + location.search;
  probe.state = location.state;
  return null;
}
describe("useBattleCarry", () => {
  it("carries the strategy into a new battle draft and goes to the pit", async () => {
    const services = await specServices();
    const probe: CarryProbe = {};
    await renderInApp(<CarryHarness probe={probe} />, { services });
    await act(async () => probe.current?.once(lesson, draft));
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
    const probe: CarryProbe = {};
    await renderInApp(<CarryHarness probe={probe} />, { services });
    await act(async () => {
      await Promise.all([probe.current?.once(lesson, draft), probe.current?.once(lesson, draft)]);
    });
    expect(save).toHaveBeenCalledTimes(1);
  });
});
