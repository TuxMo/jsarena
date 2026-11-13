import { useMemo } from "react";
import { useMotion } from "../../../app/settings";
import type { FixtureResult } from "../../../core/challenges/evaluate";
import { HERO_ID } from "../../../core/challenges/objectives";
import type { Combatant } from "../../../core/replay/record";
import { EN } from "../../../core/ui/locale/en";
import { ReplayPlayer } from "../../../core/ui/replay/replay-player";
import { fixtureLine } from "./fixture-results";

export type FixtureReplayProps = { readonly result: FixtureResult };

export function FixtureReplay({ result }: FixtureReplayProps) {
  const { reduced } = useMotion();
  const labels = useMemo(() => fixtureLabels(result.replay.combatants), [result]);
  const outcome = useMemo(
    () => ({ winnerId: result.verdict.passed ? HERO_ID : undefined, text: fixtureLine(result) }),
    [result],
  );
  return (
    <ReplayPlayer
      replay={result.replay}
      labels={labels}
      reducedMotion={reduced}
      outcome={outcome}
    />
  );
}

function fixtureLabels(combatants: readonly Combatant[]): ReadonlyMap<string, string> {
  const named = combatants.map(({ actorId, name }) => [actorId, name ?? actorId] as const);
  return new Map([...named, [HERO_ID, EN.pit.you]]);
}
