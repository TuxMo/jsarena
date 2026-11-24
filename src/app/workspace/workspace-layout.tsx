import type { ReactNode } from "react";
import { WorkspacePanels } from "./panels/panels";

export type WorkspaceLayoutProps = {
  readonly goal: ReactNode;
  readonly side?: ReactNode;
  readonly stage: ReactNode;
  readonly editor: ReactNode;
  readonly controls: ReactNode;
  readonly drawer: ReactNode;
};

export function WorkspaceLayout({
  goal,
  side,
  stage,
  editor,
  controls,
  drawer,
}: WorkspaceLayoutProps) {
  return (
    <div className={side ? "workspace with-side" : "workspace"}>
      {side}
      <div className="workspace-main">
        {goal}
        <WorkspacePanels stage={stage} editor={editor} controls={controls} drawer={drawer} />
      </div>
    </div>
  );
}
