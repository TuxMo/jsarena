import { useRef } from "react";
import EN from "../../../core/ui/locale/en.json";
import { MonsterPortrait } from "../../../core/ui/monster-portrait";
import type { DraftControls } from "../../draft/draft-controls";

export type MonsterCardProps = { readonly controller: DraftControls };

export function MonsterCard({ controller }: MonsterCardProps) {
  const reroll = useRef<HTMLButtonElement>(null);
  const { appearance } = controller.draft();
  const undo = () => {
    const button = reroll.current;
    button?.focus();
    controller.undoReroll();
  };
  return (
    <div className="monster-card">
      <MonsterPortrait appearance={appearance} name={EN.workbench.monster} />
      <div className="button-row">
        <button type="button" ref={reroll} onClick={() => controller.reroll()}>
          {EN.workbench.reroll}
        </button>
        {controller.canUndoReroll() && (
          <button type="button" onClick={undo}>
            {EN.workbench.undoReroll}
          </button>
        )}
      </div>
    </div>
  );
}
