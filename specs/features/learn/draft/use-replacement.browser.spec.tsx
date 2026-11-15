import { specController } from "@specs/helpers/game/draft-controller";
import { javascriptLesson } from "@specs/helpers/game/lessons";
import { renderInApp } from "@specs/helpers/ui/in-app";
import { unmountAll } from "@specs/helpers/ui/render";
import type { DraftControls } from "@src/app/draft/draft-controls";
import type { ReplacementChoice } from "@src/features/learn/draft/replacement";
import { useReplacement } from "@src/features/learn/draft/use-replacement";
import { act } from "react";
import { afterEach, describe, expect, it } from "vitest";

afterEach(unmountAll);
const { variant } = javascriptLesson();
type ReplacementProbe = { current?: ReplacementChoice };
function ReplacementHarness({ probe }: { readonly probe: ReplacementProbe }) {
  probe.current = useReplacement();
  return null;
}
function replacement(probe: ReplacementProbe): ReplacementChoice {
  return probe.current as ReplacementChoice;
}
function question(probe: ReplacementProbe): string | undefined {
  return replacement(probe).show({ none: () => undefined, asked: (text) => text });
}
async function startWith(controller: DraftControls = specController()) {
  const probe: ReplacementProbe = {};
  await renderInApp(<ReplacementHarness probe={probe} />);
  return { probe, controller };
}
describe("useReplacement", () => {
  it("waits for confirmation before replacing the code with the solution", async () => {
    const { probe, controller } = await startWith();
    await act(async () => replacement(probe).askSolution());
    const asked = question(probe);
    await act(async () => replacement(probe).confirm(controller, variant));
    expect([asked, question(probe)]).toEqual([
      "Replace your code with the reference solution? Your current code stays in history.",
      undefined,
    ]);
    expect(controller.replace).toHaveBeenCalledWith(variant.solution);
  });
  it("resets to the starter code when confirmed", async () => {
    const { probe, controller } = await startWith();
    await act(async () => replacement(probe).askReset());
    await act(async () => replacement(probe).confirm(controller, variant));
    expect(controller.replace).toHaveBeenCalledWith(variant.starter);
  });
  it("keeps the code when the player changes their mind", async () => {
    const { probe, controller } = await startWith();
    await act(async () => replacement(probe).askReset());
    await act(async () => replacement(probe).cancel());
    expect(question(probe)).toBeUndefined();
    expect(controller.replace).not.toHaveBeenCalled();
  });
});
