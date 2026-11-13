import { useState } from "react";
import { Sheet } from "../../app/workspace/sheet";
import { findOpponent, type Opponent } from "../../core/opponents/roster";
import { EN } from "../../core/ui/locale/en";
import { uiText } from "../../core/ui/text";
import { OpponentPicker, type OpponentPickerProps } from "./opponent-picker";

export function OpponentButton({ selectedId, onChoose, disabled }: OpponentPickerProps) {
  const [open, setOpen] = useState(false);
  const { name } = findOpponent(selectedId) as Opponent;
  const choose = (opponentId: string) => {
    onChoose(opponentId);
    setOpen(false);
  };
  return (
    <>
      <button
        type="button"
        className="opponent-button"
        disabled={disabled}
        onClick={() => setOpen(true)}
      >
        {uiText(EN.pit.chosenOpponent, { name })}
      </button>
      {open && (
        <Sheet label={EN.pit.opponent} onClose={() => setOpen(false)}>
          <OpponentPicker selectedId={selectedId} onChoose={choose} disabled={disabled} />
        </Sheet>
      )}
    </>
  );
}
