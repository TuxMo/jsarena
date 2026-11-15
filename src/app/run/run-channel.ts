import type { Latest } from "../remote/latest";
import type { RunState } from "./run-state";

export class RunChannel<Result> {
  constructor(
    private readonly latest: Latest,
    private readonly setState: (state: RunState<Result>) => void,
  ) {}
  gated(): (state: RunState<Result>) => void {
    const turn = this.latest.begin();
    return (state) => turn.ifCurrent(() => this.setState(state));
  }
}
