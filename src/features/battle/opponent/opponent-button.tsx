import { useFlag } from "../../../app/state/use-flag";
import { Sheet } from "../../../app/workspace/sheet";
import { Opponents } from "../../../core/opponents/roster";
import EN from "../../../core/ui/locale/en.json";
import { Template } from "../../../core/ui/text/template";
import { OpponentPicker, type OpponentPickerProps } from "./opponent-picker";

export function OpponentButton({ selectedId, onChoose, disabled }: OpponentPickerProps) {
  const sheet = useFlag();
  const { name } = Opponents.ROSTER.picked(selectedId);
  const choose = (opponentId: string) => {
    onChoose(opponentId);
    sheet.lower();
  };
  return (
    <>
      <button
        type="button"
        className="opponent-button"
        disabled={disabled}
        onClick={() => sheet.raise()}
      >
        {new Template(EN.pit.chosenOpponent).fill({ name })}
      </button>
      {sheet.isRaised() && (
        <Sheet label={EN.pit.opponent} onClose={() => sheet.lower()}>
          <OpponentPicker selectedId={selectedId} onChoose={choose} disabled={disabled} />
        </Sheet>
      )}
    </>
  );
}
