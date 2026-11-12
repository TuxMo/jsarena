import { OPPONENTS } from "../../core/opponents/roster";
import { EN } from "../../core/ui/locale/en";

const OPPONENT_FIELD = "opponent";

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
            <span>
              <strong>{opponent.name}</strong> {opponent.temperament}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
