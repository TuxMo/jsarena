import type { Stage } from "../renderer/arena-scene";
import { FramePresentation, type Presentation } from "../renderer/presentation";
import type { OpeningRecord } from "./opening-record";

export class ArenaOpening {
  constructor(private readonly record: OpeningRecord) {}
  stage(): Stage {
    const { state, combatants } = this.record;
    return { board: state.board, combatants };
  }
  present(labels: ReadonlyMap<string, string>): Presentation {
    const { state, combatants } = this.record;
    const frame = { state, turn: undefined };
    return FramePresentation.of({ frame, combatants, labels }).present();
  }
}
