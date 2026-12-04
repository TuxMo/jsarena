import type { ReactNode } from "react";
import { WorkspacePanels } from "./panels/panels";

export type WorkspaceLayoutProps = {
  readonly goal: ReactNode;
  readonly side?: ReactNode;
  readonly stage: ReactNode;
  readonly stageToolbar?: ReactNode;
  readonly editor: ReactNode;
  readonly navigation?: ReactNode;
  readonly controls?: ReactNode;
  readonly guidance?: ReactNode;
  readonly drawer: ReactNode;
};

export function WorkspaceLayout({
  goal,
  side,
  stage,
  stageToolbar,
  editor,
  navigation,
  controls,
  guidance,
  drawer,
}: WorkspaceLayoutProps) {
  return (
    <div className={side ? "workspace with-side" : "workspace"}>
      {goal}
      {side}
      <div className="workspace-main">
        <WorkspacePanels
          stage={stage}
          stageToolbar={stageToolbar}
          editor={editor}
          navigation={navigation}
          controls={controls}
          guidance={guidance}
          drawer={drawer}
        />
      </div>
    </div>
  );
}
