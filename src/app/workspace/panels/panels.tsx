import { type ReactNode, useState } from "react";
import { WorkspacePanelChoice } from "./choice";
import { WorkspacePanelTabs } from "./tabs";

export type WorkspacePanelsProps = {
  readonly stage: ReactNode;
  readonly editor: ReactNode;
  readonly controls: ReactNode;
  readonly drawer: ReactNode;
};

export function WorkspacePanels({ stage, editor, controls, drawer }: WorkspacePanelsProps) {
  const [selected, select] = useState(WorkspacePanelChoice.ARENA);
  return (
    <>
      <WorkspacePanelTabs selected={selected} onSelect={select} />
      <div className="stage-editor">
        <WorkspacePanel choice={WorkspacePanelChoice.ARENA} selected={selected}>
          {stage}
        </WorkspacePanel>
        <WorkspacePanel choice={WorkspacePanelChoice.CODE} selected={selected}>
          {editor}
        </WorkspacePanel>
      </div>
      {controls}
      <WorkspacePanel choice={WorkspacePanelChoice.DETAILS} selected={selected}>
        {drawer}
      </WorkspacePanel>
    </>
  );
}

type PanelProps = {
  readonly choice: WorkspacePanelChoice;
  readonly selected: WorkspacePanelChoice;
  readonly children: ReactNode;
};
export function WorkspacePanel({ choice, selected, children }: PanelProps) {
  return (
    <div id={choice.panelId()} className={choice.className(selected)}>
      {children}
    </div>
  );
}
