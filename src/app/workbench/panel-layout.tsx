import { type ReactNode, useState } from "react";
import { EN } from "../../core/ui/locale/en";
import { useMediaQuery } from "../shell/use-media-query";

export const NARROW_SCREEN_QUERY = "(max-width: 960px)";

const PANELS = { stage: "stage", work: "work" } as const;

type Panel = (typeof PANELS)[keyof typeof PANELS];

export type PanelLayoutProps = {
  readonly stage: ReactNode;
  readonly work: ReactNode;
  readonly results?: unknown;
};

type SwitchProps = {
  readonly shown: Panel;
  readonly unseen: boolean;
  readonly onShow: (panel: Panel) => void;
};

export function PanelLayout({ stage, work, results }: PanelLayoutProps) {
  const narrow = useMediaQuery(NARROW_SCREEN_QUERY);
  const [shown, setShown] = useState<Panel>(PANELS.work);
  const [seen, setSeen] = useState<unknown>(results);
  const show = (panel: Panel) => {
    setShown(panel);
    setSeen(panel === PANELS.stage ? results : seen);
  };
  return (
    <div className="panel-layout">
      {narrow && <PanelSwitch shown={shown} unseen={results !== seen} onShow={show} />}
      <div className="panel" hidden={narrow && shown !== PANELS.stage}>
        {stage}
      </div>
      <div className="panel" hidden={narrow && shown !== PANELS.work}>
        {work}
      </div>
    </div>
  );
}

function PanelSwitch({ shown, unseen, onShow }: SwitchProps) {
  return (
    <fieldset className="panel-switch button-row">
      <legend className="visually-hidden">{EN.panels.switch}</legend>
      {Object.values(PANELS).map((panel) => (
        <button
          key={panel}
          type="button"
          aria-pressed={shown === panel}
          onClick={() => onShow(panel)}
        >
          {panelName(panel, unseen)}
        </button>
      ))}
    </fieldset>
  );
}

function panelName(panel: Panel, unseen: boolean): string {
  return panel === PANELS.stage && unseen ? EN.panels.stageUpdated : EN.panels[panel];
}
