import { disposeServices, specServices } from "@specs/helpers/platform/services";
import { renderInApp } from "@specs/helpers/ui/in-app";
import { unmountAll } from "@specs/helpers/ui/render";
import { LocalDraft } from "@src/core/storage/draft";
import type { BattleDraft } from "@src/features/battle/draft/battle-draft";
import STARTER from "@src/features/battle/draft/guest/starter.js?raw";
import { useBattleDraft } from "@src/features/battle/draft/use-battle-draft";
import { afterEach, describe, expect, it } from "vitest";

afterEach(async () => {
  await unmountAll();
  disposeServices();
});

type Probe = { current?: BattleDraft };

function Harness({ probe }: { readonly probe: Probe }) {
  probe.current = useBattleDraft();
  return null;
}

const appearance = {
  seed: 3,
  generatorVersion: 2,
  recipe: {
    silhouette: "ghost",
    paletteId: "moonlight",
    eyes: "round",
    mouth: "grin",
    accessory: "none",
  } as const,
};
const BATTLE_STARTER = { language: "javascript", source: STARTER };

const strategyOf = (probe: Probe) =>
  probe.current?.show({ loading: () => undefined, ready: (controls) => controls.strategy() });

describe("useBattleDraft", () => {
  it("starts from the battle starter when there is no saved draft", async () => {
    const probe: Probe = {};
    await renderInApp(<Harness probe={probe} />, { path: "/battle" });
    await expect.poll(() => strategyOf(probe)).toEqual(BATTLE_STARTER);
  });

  it("opens the draft named in the address", async () => {
    const services = await specServices();
    await services.drafts.saveBattleDraft(
      "mine",
      LocalDraft.fresh({ language: "javascript", source: "// mine" }, appearance, 1).record(),
    );
    const probe: Probe = {};
    await renderInApp(<Harness probe={probe} />, { services, path: "/battle?draft=mine" });
    await expect.poll(() => strategyOf(probe)?.source).toBe("// mine");
  });

  it("keeps edits made after arriving from a lesson when the page is reloaded", async () => {
    const services = await specServices();
    const carried = LocalDraft.fresh(
      { language: "javascript", source: "// carried" },
      appearance,
      1,
    ).record();
    const edited = LocalDraft.fresh(
      { language: "javascript", source: "// carried, then edited" },
      appearance,
      2,
    ).record();
    await services.drafts.saveBattleDraft("moved", edited);
    const probe: Probe = {};
    await renderInApp(<Harness probe={probe} />, {
      services,
      path: "/battle?draft=moved",
      state: { draft: carried },
    });
    await expect.poll(() => strategyOf(probe)?.source).toBe("// carried, then edited");
  });

  it("uses the carried strategy when saves are off", async () => {
    const { ServiceComposer } = await import("@src/app/services/composer");
    const services = await new ServiceComposer({ indexedDB: undefined }).compose();
    const carried = LocalDraft.fresh(
      { language: "javascript", source: "// carried" },
      appearance,
      1,
    ).record();
    const probe: Probe = {};
    await renderInApp(<Harness probe={probe} />, {
      services,
      path: "/battle?draft=x",
      state: { draft: carried },
    });
    await expect.poll(() => strategyOf(probe)?.source).toBe("// carried");
    services.runtimes.dispose();
  });

  it("names the lesson the strategy came from", async () => {
    const probe: Probe = {};
    await renderInApp(<Harness probe={probe} />, { path: "/battle?from=blind-hunter" });
    expect(probe.current?.fromLesson()?.title).toBe("The Blind Hunter");
  });

  it("names no lesson when it did not come from one", async () => {
    const probe: Probe = {};
    await renderInApp(<Harness probe={probe} />, { path: "/battle?from=nowhere" });
    expect(probe.current?.fromLesson()).toBeUndefined();
  });
});
