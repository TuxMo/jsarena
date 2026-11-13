import { useState } from "react";
import { EN } from "../../core/ui/locale/en";
import { MonsterPortrait } from "../../core/ui/monster-portrait";
import type { DraftController } from "../use-draft";
import { MonsterDialog } from "./monster-dialog";

const AVATAR_SIZE = 40;

export type MonsterAvatarProps = { readonly controller: DraftController };

export function MonsterAvatar({ controller }: MonsterAvatarProps) {
  const [open, setOpen] = useState(false);
  const { appearance } = controller.draft;
  return (
    <div className="monster-avatar">
      {!open && (
        <MonsterPortrait appearance={appearance} name={EN.workbench.monster} size={AVATAR_SIZE} />
      )}
      <button type="button" onClick={() => setOpen(true)}>
        {EN.workbench.changeLook}
      </button>
      {open && <MonsterDialog controller={controller} onClose={() => setOpen(false)} />}
    </div>
  );
}
