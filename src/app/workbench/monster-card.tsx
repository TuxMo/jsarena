import { useRef } from "react";
import { EN } from "../../core/ui/locale/en";
import { MonsterPortrait } from "../../core/ui/monster-portrait";
import type { DraftController } from "../use-draft";

export type MonsterCardProps = { readonly controller: DraftController };

export function MonsterCard({ controller }: MonsterCardProps) {
  const reroll = useRef<HTMLButtonElement>(null);
  const undo = () => {
    reroll.current?.focus();
    controller.undoReroll();
  };
  return (
    <div className="monster-card">
      <MonsterPortrait appearance={controller.draft.appearance} name={EN.workbench.monster} />
      <div className="button-row">
        <button type="button" ref={reroll} onClick={controller.reroll}>
          {EN.workbench.reroll}
        </button>
        {controller.canUndoReroll && (
          <button type="button" onClick={undo}>
            {EN.workbench.undoReroll}
          </button>
        )}
      </div>
    </div>
  );
}
