import type { Dispatch, SetStateAction } from "react";
import type { DraftClock } from "./draft-clock";
import type { DraftState, DraftTransition } from "./draft-state";

export class DraftSender {
  constructor(
    private readonly setState: Dispatch<SetStateAction<DraftState>>,
    private readonly clock: DraftClock,
  ) {}
  send(transition: DraftTransition): void {
    const moment = this.clock.moment();
    this.setState((state) => state.apply(transition, moment));
  }
}
