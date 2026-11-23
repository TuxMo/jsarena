import { javascript } from "@specs/helpers/platform/sandbox";
import { disposeServices, specServices } from "@specs/helpers/platform/services";
import { render, unmountAll } from "@specs/helpers/ui/render";
import type { DraftControls } from "@src/app/draft/draft-controls";
import type { DraftSource } from "@src/app/draft/draft-source";
import { useDraft } from "@src/app/draft/use-draft";
import type { Services } from "@src/app/services/services";
import { ServicesScope } from "@src/app/services/services-scope";
import { type Draft, LocalDraft } from "@src/core/storage/draft";
import { act, type ReactElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(async () => {
  await unmountAll();
  disposeServices();
});

const appearance = {
  seed: 5,
  generatorVersion: 2,
  recipe: {
    silhouette: "ghost",
    paletteId: "moonlight",
    eyes: "round",
    mouth: "grin",
    accessory: "none",
  } as const,
};

type Probe = { current: DraftControls | undefined };

function sourceFor(services: Services, draftId: string, fallbackSource: string): DraftSource {
  return {
    load: () => services.drafts.battleDraft(draftId),
    save: (draft: Draft) => services.drafts.saveBattleDraft(draftId, draft),
    fallback: async () => LocalDraft.fresh(javascript(fallbackSource), appearance, 1).record(),
  };
}

function Harness({ source, probe }: { readonly source: DraftSource; readonly probe: Probe }) {
  probe.current = useDraft(source);
  return <output>{probe.current?.draft().strategy.source ?? "loading"}</output>;
}

function within(services: Services, child: ReactElement) {
  const scope = ServicesScope.HERE;
  return <scope.context.Provider value={scope.held(services)}>{child}</scope.context.Provider>;
}

async function mount(services: Services, source: DraftSource) {
  const probe: Probe = { current: undefined };
  const rendered = await render(within(services, <Harness source={source} probe={probe} />));
  await expect.poll(() => probe.current).toBeDefined();
  return { probe, rendered };
}

function controller(probe: Probe): DraftControls {
  return probe.current as DraftControls;
}

describe("useDraft loading", () => {
  it("offers no controller until the draft has loaded", async () => {
    const services = await specServices();
    const pending: DraftSource = {
      load: () => new Promise(() => undefined),
      save: async () => true,
      fallback: async () => LocalDraft.fresh(javascript("x"), appearance, 1).record(),
    };
    const probe: Probe = { current: undefined };
    await render(within(services, <Harness source={pending} probe={probe} />));
    expect(probe.current).toBeUndefined();
  });
  it("loads a stored draft", async () => {
    const services = await specServices();
    await services.drafts.saveBattleDraft(
      "a",
      LocalDraft.fresh(javascript("stored"), appearance, 1).record(),
    );
    const { probe } = await mount(services, sourceFor(services, "a", "fallback"));
    expect(controller(probe).draft().strategy.source).toBe("stored");
  });
  it("does not save a stored draft it only loaded", async () => {
    const services = await specServices();
    const stored = LocalDraft.fresh(javascript("stored"), appearance, 1).record();
    await services.drafts.saveBattleDraft("a", stored);
    const save = vi.fn(async () => true);
    const source = { ...sourceFor(services, "a", "fallback"), save };
    await mount(services, source);
    await new Promise((settle) => setTimeout(settle, 50));
    expect(save).not.toHaveBeenCalled();
  });
  it("starts from the fallback and saves it when nothing is stored", async () => {
    const services = await specServices();
    await mount(services, sourceFor(services, "a", "fallback"));
    await expect
      .poll(async () => (await services.drafts.battleDraft("a"))?.strategy.source)
      .toBe("fallback");
  });
  it("never writes one draft into another when the source changes in place", async () => {
    const services = await specServices();
    await services.drafts.saveBattleDraft(
      "b",
      LocalDraft.fresh(javascript("b's own code"), appearance, 1).record(),
    );
    const sourceA = sourceFor(services, "a", "a's code");
    const { probe, rendered } = await mount(services, sourceA);
    await rendered.rerender(
      within(services, <Harness source={sourceFor(services, "b", "unused")} probe={probe} />),
    );
    await expect.poll(() => controller(probe).draft().strategy.source).toBe("b's own code");
    expect((await services.drafts.battleDraft("b"))?.strategy.source).toBe("b's own code");
  });
});

describe("useDraft editing", () => {
  it("edits without adding history", async () => {
    const services = await specServices();
    const { probe } = await mount(services, sourceFor(services, "a", "start"));
    await act(async () => controller(probe).edit("typed"));
    expect([controller(probe).draft().strategy.source, controller(probe).draft().history]).toEqual([
      "typed",
      [],
    ]);
  });
  it("replaces with history and restores the previous code", async () => {
    const services = await specServices();
    const { probe } = await mount(services, sourceFor(services, "a", "start"));
    await act(async () => controller(probe).replace("solution"));
    await act(async () => controller(probe).restore());
    expect(controller(probe).draft().strategy.source).toBe("start");
  });
  it("adopts an imported strategy and appearance together, keeping the old code in history", async () => {
    const services = await specServices();
    const { probe } = await mount(services, sourceFor(services, "a", "start"));
    const imported = { language: "other", source: "imported" };
    await act(async () =>
      controller(probe).adopt(imported, {
        seed: 99,
        generatorVersion: 2,
        recipe: {
          silhouette: "ghost",
          paletteId: "moonlight",
          eyes: "round",
          mouth: "grin",
          accessory: "none",
        } as const,
      }),
    );
    expect([
      controller(probe).draft().strategy,
      controller(probe).draft().appearance.seed,
      controller(probe).draft().history,
    ]).toEqual([imported, 99, [javascript("start")]]);
  });
  it("rerolls the appearance without touching the code, and undoes the reroll", async () => {
    const services = await specServices();
    const { probe } = await mount(services, sourceFor(services, "a", "start"));
    await act(async () => controller(probe).reroll());
    expect([
      controller(probe).draft().strategy.source,
      controller(probe).draft().appearance.seed === appearance.seed,
      controller(probe).canUndoReroll(),
    ]).toEqual(["start", false, true]);
    await act(async () => controller(probe).undoReroll());
    expect([controller(probe).draft().appearance, controller(probe).canUndoReroll()]).toEqual([
      appearance,
      false,
    ]);
  });
  it("forgets an undoable reroll once an imported strategy brings its own monster", async () => {
    const services = await specServices();
    const { probe } = await mount(services, sourceFor(services, "a", "start"));
    await act(async () => controller(probe).reroll());
    await act(async () =>
      controller(probe).adopt(javascript("imported"), {
        seed: 77,
        generatorVersion: 2,
        recipe: {
          silhouette: "ghost",
          paletteId: "moonlight",
          eyes: "round",
          mouth: "grin",
          accessory: "none",
        } as const,
      }),
    );
    expect([controller(probe).canUndoReroll(), controller(probe).draft().appearance.seed]).toEqual([
      false,
      77,
    ]);
  });
  it("forgets an undoable reroll when it switches to another draft", async () => {
    const services = await specServices();
    const { probe, rendered } = await mount(services, sourceFor(services, "a", "start"));
    await act(async () => controller(probe).reroll());
    await rendered.rerender(
      within(services, <Harness source={sourceFor(services, "b", "other")} probe={probe} />),
    );
    await expect.poll(() => controller(probe).draft().strategy.source).toBe("other");
    expect(controller(probe).canUndoReroll()).toBe(false);
  });
});
