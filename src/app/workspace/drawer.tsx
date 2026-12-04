import { type ReactNode, useId } from "react";
import EN from "../../core/ui/locale/en.json";
import { TabButton } from "./tab-button";
import { useDrawerTab } from "./use-drawer-tab";

export type DrawerTab = {
  readonly id: string;
  readonly label: string;
  readonly content: ReactNode;
};

export type DrawerProps = {
  readonly tabs: readonly DrawerTab[];
  readonly problem: boolean;
  readonly results: unknown;
};

export function Drawer({ tabs, problem, results }: DrawerProps) {
  const drawer = useDrawerTab(problem, results);
  const prefix = useId();
  return (
    <section className="card drawer" aria-label={EN.drawer.label}>
      <div className="drawer-tabs button-row">
        {tabs.map((tab) => (
          <TabButton
            key={tab.id}
            tab={tab}
            paneId={`${prefix}${tab.id}`}
            pressed={tab.id === drawer.active()}
            flagged={drawer.isFlagged(tab.id)}
            onShow={(pane) => drawer.show(pane)}
          />
        ))}
      </div>
      {tabs.map((tab) => (
        <div
          key={tab.id}
          className="drawer-pane"
          id={`${prefix}${tab.id}`}
          hidden={tab.id !== drawer.active()}
          tabIndex={tab.id === drawer.active() ? 0 : undefined}
        >
          <h2 className="visually-hidden">{tab.label}</h2>
          {tab.content}
        </div>
      ))}
    </section>
  );
}
