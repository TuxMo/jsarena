import { type ReactNode, useId } from "react";
import { EN } from "../../core/ui/locale/en";
import { DRAWER_TABS, type DrawerTabId, useDrawerTab } from "./use-drawer-tab";

export type DrawerTab = {
  readonly id: DrawerTabId;
  readonly label: string;
  readonly content: ReactNode;
};

export type DrawerProps = {
  readonly tabs: readonly DrawerTab[];
  readonly problem: boolean;
  readonly results: unknown;
};

type TabButtonProps = {
  readonly tab: DrawerTab;
  readonly paneId: string;
  readonly pressed: boolean;
  readonly flagged: boolean;
  readonly onShow: (tab: DrawerTabId) => void;
};

export function Drawer({ tabs, problem, results }: DrawerProps) {
  const { active, show } = useDrawerTab(problem, results);
  const prefix = useId();
  return (
    <section className="card drawer" aria-label={EN.drawer.label}>
      <div className="drawer-tabs button-row">
        {tabs.map((tab) => (
          <TabButton
            key={tab.id}
            tab={tab}
            paneId={`${prefix}${tab.id}`}
            pressed={tab.id === active}
            flagged={problem && tab.id === DRAWER_TABS.problems}
            onShow={show}
          />
        ))}
      </div>
      {tabs.map((tab) => (
        <div
          key={tab.id}
          className="drawer-pane"
          id={`${prefix}${tab.id}`}
          hidden={tab.id !== active}
        >
          <h2 className="visually-hidden">{tab.label}</h2>
          {tab.content}
        </div>
      ))}
    </section>
  );
}

function TabButton({ tab, paneId, pressed, flagged, onShow }: TabButtonProps) {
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
