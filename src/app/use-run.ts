import { type RefObject, useEffect, useRef, useState } from "react";
import { RunCancelledError } from "../core/sandbox/worker/client";
import { EN } from "../core/ui/locale/en";
import { useServices } from "./services";

export const RUN_PHASES = {
  idle: "idle",
  running: "running",
  stopped: "stopped",
  failed: "failed",
  finished: "finished",
} as const;

export type RunState<Result> =
  | { readonly phase: typeof RUN_PHASES.idle }
  | { readonly phase: typeof RUN_PHASES.running; readonly progress: string }
  | { readonly phase: typeof RUN_PHASES.stopped }
  | { readonly phase: typeof RUN_PHASES.failed }
  | { readonly phase: typeof RUN_PHASES.finished; readonly result: Result };

export type RunController<Result> = {
  readonly state: RunState<Result>;
  readonly running: boolean;
  readonly start: (
    task: (report: (progress: string) => void) => Promise<Result>,
    startingText: string,
  ) => void;
  readonly stop: () => void;
};

type SetRunState<Result> = (state: RunState<Result>) => void;

const IDLE = { phase: RUN_PHASES.idle } as const;

const STOP_TEXT: Readonly<Partial<Record<RunState<unknown>["phase"], string>>> = {
  [RUN_PHASES.stopped]: EN.workbench.stopped,
  [RUN_PHASES.failed]: EN.workbench.failed,
};

export function useRun<Result>(): RunController<Result> {
  const { runtimes } = useServices();
  const [state, setState] = useState<RunState<Result>>(IDLE);
  const latest = useRef(0);
  const running = state.phase === RUN_PHASES.running;
  useStopOnLeave(running, runtimes);
  return { state, running, start: starter(setState, latest), stop: () => runtimes.cancel() };
}

export function runStatus(state: RunState<unknown>): string {
  return state.phase === RUN_PHASES.running ? state.progress : (STOP_TEXT[state.phase] ?? "");
}

export function finishedResult<Result>(state: RunState<Result>): Result | undefined {
  return state.phase === RUN_PHASES.finished ? state.result : undefined;
}

function useStopOnLeave(running: boolean, runtimes: { cancel(): void }): void {
  const runningRef = useRef(running);
  runningRef.current = running;
  useEffect(
    () => () => {
      if (runningRef.current) {
        runtimes.cancel();
      }
    },
    [runtimes],
  );
}

function starter<Result>(
  setState: SetRunState<Result>,
  latest: RefObject<number>,
): RunController<Result>["start"] {
  return (task, startingText) => {
    const set = currentOnly(setState, latest);
    set({ phase: RUN_PHASES.running, progress: startingText });
    task((progress) => set({ phase: RUN_PHASES.running, progress }))
      .then((result) => set({ phase: RUN_PHASES.finished, result }))
      .catch((error: unknown) => set(failure(error)));
  };
}
function currentOnly<Result>(
  setState: SetRunState<Result>,
  latest: RefObject<number>,
): SetRunState<Result> {
  latest.current += 1;
  const token = latest.current;
  return (state) => token === latest.current && setState(state);
}

function failure(error: unknown): RunState<never> {
  return { phase: error instanceof RunCancelledError ? RUN_PHASES.stopped : RUN_PHASES.failed };
}
