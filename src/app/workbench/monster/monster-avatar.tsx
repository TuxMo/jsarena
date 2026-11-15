import EN from "../../../core/ui/locale/en.json";
import { MonsterPortrait } from "../../../core/ui/monster-portrait";
import type { DraftControls } from "../../draft/draft-controls";
import { useFlag } from "../../state/use-flag";
import { AvatarSize } from "./avatar-size";
import { MonsterDialog } from "./monster-dialog";

export type MonsterAvatarProps = { readonly controller: DraftControls };

export function MonsterAvatar({ controller }: MonsterAvatarProps) {
  const open = useFlag();
  const { appearance } = controller.draft();
  return (
    <div className="monster-avatar">
      {!open.isRaised() && (
        <MonsterPortrait
          appearance={appearance}
          name={EN.workbench.monster}
          size={AvatarSize.STANDARD.pixels()}
        />
      )}
      <button type="button" onClick={() => open.raise()}>
        {EN.workbench.changeLook}
      </button>
      {open.isRaised() && <MonsterDialog controller={controller} onClose={() => open.lower()} />}
    </div>
  );
}
