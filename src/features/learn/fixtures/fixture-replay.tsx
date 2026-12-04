import { useMemo } from "react";
import { useMotion } from "../../../app/motion/use-motion";
import type { FixtureResult } from "../../../core/challenges/evaluate";
import type { ReplayLaunch } from "../../../core/ui/replay/replay-controls";
import { ReplayPlayer } from "../../../core/ui/replay/replay-player";
import { FixtureLabels } from "./fixture-labels";
import { FixtureOutcome } from "./fixture-outcome";
export type FixtureReplayProps = { readonly result: FixtureResult; readonly launch: ReplayLaunch };
export function FixtureReplay({ result, launch }: FixtureReplayProps) {
  const reduced = useMotion().isReduced();
  const labels = useMemo(() => new FixtureLabels(result).map(), [result]);
  const outcome = useMemo(() => new FixtureOutcome(result).value(), [result]);
  return (
    <ReplayPlayer
      replay={result.replay}
      labels={labels}
      reducedMotion={reduced}
      outcome={outcome}
      launch={launch}
    />
  );
}
