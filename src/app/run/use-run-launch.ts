import { type Dispatch, type SetStateAction, useMemo } from "react";
import { useLatest } from "../remote/latest";
import { useServices } from "../services/services";
import { RunChannel } from "./run-channel";
import { RunLaunch } from "./run-launch";
import type { RunState } from "./run-state";
export function useRunLaunch<Result>(
  setState: Dispatch<SetStateAction<RunState<Result>>>,
): RunLaunch<Result> {
  const { runtimes } = useServices();
  const latest = useLatest();
  return useMemo(
    () => new RunLaunch<Result>(runtimes, new RunChannel(latest, setState)),
    [runtimes, latest, setState],
  );
}
