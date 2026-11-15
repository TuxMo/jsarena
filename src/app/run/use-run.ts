import { useState } from "react";
import { RunControls } from "./run-controls";
import { Idle, type RunState } from "./run-state";
import { useRunLaunch } from "./use-run-launch";
import { useStopOnLeave } from "./use-stop-on-leave";
export function useRun<Result>(): RunControls<Result> {
  const [state, setState] = useState<RunState<Result>>(Idle.AT_REST);
  const launch = useRunLaunch(setState);
  useStopOnLeave(state);
  return new RunControls(state, launch);
}
