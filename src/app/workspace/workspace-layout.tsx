import type { ReactNode } from "react";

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
        <div className="stage-editor">
          {stage}
          {editor}
        </div>
        {controls}
        {drawer}
      </div>
    </div>
  );
}
