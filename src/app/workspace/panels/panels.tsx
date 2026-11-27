import { type ReactNode, useState } from "react";
import EN from "../../../core/ui/locale/en.json";
import { WorkspacePanelChoice } from "./choice";
import { WorkspacePanelTabs } from "./tabs";

export type WorkspacePanelsProps = {
  readonly stage: ReactNode;
  readonly stageToolbar?: ReactNode;
  readonly editor: ReactNode;
  readonly navigation?: ReactNode;
  readonly controls: ReactNode;
  readonly guidance?: ReactNode;
  readonly drawer: ReactNode;
};

export function WorkspacePanels(props: WorkspacePanelsProps) {
  const { stage, stageToolbar, editor, navigation, controls, guidance, drawer } = props;
  const [selected, select] = useState(WorkspacePanelChoice.ARENA);
  return (
    <>
      <WorkspacePanelTabs selected={selected} onSelect={select} />
      <div className="stage-editor">
        <WorkspacePanel choice={WorkspacePanelChoice.ARENA} selected={selected}>
          <h2 className="tablet-stage-heading">{WorkspacePanelChoice.ARENA.label}</h2>
          <div className="mobile-stage-toolbar">{stageToolbar}</div>
          {stage}
        </WorkspacePanel>
        <WorkspacePanel choice={WorkspacePanelChoice.CODE} selected={selected}>
          {editor}
        </WorkspacePanel>
      </div>
      {navigation}
      <div className="workbench-console">
        {controls}
        <WorkspacePanel choice={WorkspacePanelChoice.DETAILS} selected={selected}>
          {guidance && (
            <details className="workspace-guidance">
              <summary>{EN.learn.briefing}</summary>
              {guidance}
            </details>
          )}
          {drawer}
        </WorkspacePanel>
      </div>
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
