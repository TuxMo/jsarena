import EN from "../../core/ui/locale/en.json";
import type { DrawerTab } from "./drawer";

export type TabButtonProps = {
  readonly tab: DrawerTab;
  readonly paneId: string;
  readonly pressed: boolean;
  readonly flagged: boolean;
  readonly onShow: (tab: string) => void;
};

export function TabButton({ tab, paneId, pressed, flagged, onShow }: TabButtonProps) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      aria-controls={paneId}
      onClick={() => onShow(tab.id)}
    >
      {tab.label}
      {flagged && <span className="badge flagged"> {EN.drawer.attention}</span>}
    </button>
  );
}
