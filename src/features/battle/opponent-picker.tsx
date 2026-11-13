import { OPPONENTS } from "../../core/opponents/roster";
import { EN } from "../../core/ui/locale/en";
import { MonsterPortrait } from "../../core/ui/monster-portrait";

const OPPONENT_FIELD = "opponent";
const ROSTER_PORTRAIT_SIZE = 40;

export type OpponentPickerProps = {
  readonly selectedId: string;
  readonly onChoose: (opponentId: string) => void;
  readonly disabled: boolean;
};

export function OpponentPicker({ selectedId, onChoose, disabled }: OpponentPickerProps) {
  return (
    <fieldset className="opponents">
      <legend>{EN.pit.opponent}</legend>
      <div className="opponent-options">
        {OPPONENTS.map((opponent) => (
          <label key={opponent.id} className="opponent-option">
            <input
              type="radio"
              name={OPPONENT_FIELD}
              value={opponent.id}
              checked={opponent.id === selectedId}
              onChange={() => onChoose(opponent.id)}
              disabled={disabled}
            />
            <span aria-hidden="true">
              <MonsterPortrait
                appearance={opponent.appearance}
                name={opponent.shortName}
                size={ROSTER_PORTRAIT_SIZE}
              />
            </span>
            <span>
              <strong>{opponent.name}</strong> <small>{opponent.temperament}</small>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
