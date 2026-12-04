import { type Opponent, Opponents } from "../../../core/opponents/roster";
import type { OpponentPickerProps } from "./opponent-picker";
export class OpponentControls {
  constructor(
    private readonly opponent: Opponent,
    private readonly change: (next: Opponent) => void,
  ) {}
  selected(): Opponent {
    return this.opponent;
  }
  selectedId(): string {
    return this.opponent.id;
  }
  picker(disabled: boolean): OpponentPickerProps {
    const selectedId = this.opponent.id;
    return { selectedId, onChoose: (id) => this.change(Opponents.ROSTER.picked(id)), disabled };
  }
}
