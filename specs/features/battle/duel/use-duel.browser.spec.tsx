import { disposeServices } from "@specs/helpers/platform/services";
import { renderInApp } from "@specs/helpers/ui/in-app";
import { unmountAll } from "@specs/helpers/ui/render";
import { type Opponent, Opponents } from "@src/core/opponents/roster";
import { LocalDraft } from "@src/core/storage/draft";
import type { Duel } from "@src/features/battle/duel/duel";
import { useDuel } from "@src/features/battle/duel/use-duel";
import { act } from "react";
import { afterEach, describe, expect, it } from "vitest";

afterEach(async () => {
  await unmountAll();
  disposeServices();
});

const chaser = Opponents.ROSTER.find("chaser") as Opponent;
const RUN_TIMEOUT = { timeout: 30_000 };
const WAIT = "function decide() { return { type: 'wait' }; }";

type Probe = { current?: Duel; statuses: string[] };

function Harness({ probe }: { readonly probe: Probe }) {
  const draft = LocalDraft.fresh(
    { language: "javascript", source: WAIT },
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
  probe.current = useDuel(chaser, draft);
  probe.statuses.push(probe.current.status());
  return null;
}

function duel(probe: Probe): Duel {
  return probe.current as Duel;
}

describe("useDuel", () => {
  it("has no replay before the first match", async () => {
    const probe: Probe = { statuses: [] };
    await renderInApp(<Harness probe={probe} />);
    expect([duel(probe).replay(), duel(probe).isRunning()]).toEqual([undefined, false]);
  });

  it("plays the match against the chosen opponent and keeps its replay", async () => {
    const probe: Probe = { statuses: [] };
    await renderInApp(<Harness probe={probe} />);
    await act(async () => duel(probe).start());
    await expect.poll(() => duel(probe).replay()?.scenario.id, RUN_TIMEOUT).toBe("pit/chaser");
  });

  it("reports each round as it is played", async () => {
    const probe: Probe = { statuses: [] };
    await renderInApp(<Harness probe={probe} />);
    await act(async () => duel(probe).start());
    await expect.poll(() => duel(probe).replay(), RUN_TIMEOUT).toBeDefined();
    expect(probe.statuses).toEqual(
      expect.arrayContaining(["Playing the match…", "Playing round 1…"]),
    );
  });
  it("reports the result once the match finishes", async () => {
    const probe: Probe = { statuses: [] };
    await renderInApp(<Harness probe={probe} />);
    await act(async () => duel(probe).start());
    await expect
      .poll(() => duel(probe).status(), RUN_TIMEOUT)
      .toBe("Chaser wins as the last monster standing.");
  });
});
