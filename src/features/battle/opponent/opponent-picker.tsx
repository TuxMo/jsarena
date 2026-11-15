import { Opponents } from "../../../core/opponents/roster";
import EN from "../../../core/ui/locale/en.json";
import { MonsterPortrait } from "../../../core/ui/monster-portrait";
import { PortraitSize } from "../../../core/ui/portrait-size";
import { OpponentField } from "./opponent-field";

export type OpponentPickerProps = {
  readonly selectedId: string;
  readonly onChoose: (opponentId: string) => void;
  readonly disabled: boolean;
};

export function OpponentPicker({ selectedId, onChoose, disabled }: OpponentPickerProps) {
  const options = Opponents.ROSTER.all();
  return (
    <fieldset className="opponents">
      <legend>{EN.pit.opponent}</legend>
      <div className="opponent-options">
        {options.map((opponent) => (
          <label key={opponent.id} className="opponent-option">
            <input
              type="radio"
              name={OpponentField.NAME.name()}
              value={opponent.id}
              checked={opponent.id === selectedId}
              onChange={() => onChoose(opponent.id)}
              disabled={disabled}
            />
            <span aria-hidden="true">
              <MonsterPortrait
                appearance={opponent.appearance}
                name={opponent.shortName}
                size={PortraitSize.ROSTER.pixels()}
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

export function OpponentRoster(choice: OpponentPickerProps) {
  return (
    <div className="card roster">
      <OpponentPicker {...choice} />
    </div>
  );
}
