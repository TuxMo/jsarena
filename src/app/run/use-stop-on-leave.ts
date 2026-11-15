import { useEffect, useMemo } from "react";
import { useServices } from "../services/services";
import { RunGuard } from "./run-guard";
import type { RunState } from "./run-state";

export function useStopOnLeave(state: RunState<unknown>): void {
  const { runtimes } = useServices();
  const guard = useMemo(() => new RunGuard(runtimes), [runtimes]);
  guard.observe(state);
  useEffect(() => guard.watch(), [guard]);
}
