import { useState } from "react";
import { AppearanceLook } from "../../../core/appearance/customization/look";
import EN from "../../../core/ui/locale/en.json";
import { MonsterPortrait } from "../../../core/ui/monster-portrait";
import type { DraftControls } from "../../draft/draft-controls";
import { LookControls } from "./look-controls";

export type MonsterCardProps = { readonly controller: DraftControls; readonly onSave: () => void };

export function MonsterCard({ controller, onSave }: MonsterCardProps) {
  const [look, setLook] = useState(new AppearanceLook(controller.appearance()));
  const save = () => new MonsterSave(controller, onSave).run(look);
  return (
    <div className="monster-card">
      <MonsterPortrait appearance={look.identity()} name={EN.workbench.monster} />
      <LookControls look={look} onChange={setLook} />
      <div className="button-row">
        <button type="button" onClick={() => setLook(look.rerolled(look.nextSeed()))}>
          {EN.workbench.reroll}
        </button>
        <button type="button" className="primary" onClick={save}>
          Save appearance
        </button>
      </div>
    </div>
  );
}

class MonsterSave {
  constructor(
    private readonly controller: DraftControls,
    private readonly onSaved: () => void,
  ) {}
  run(look: AppearanceLook): void {
    this.controller.adoptAppearance(look.identity());
    this.onSaved();
  }
}
