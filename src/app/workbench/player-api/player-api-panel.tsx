import EN from "../../../core/ui/locale/en.json";
import { ApiSection } from "./api-section";
import { PlayerApiLimits } from "./player-api-limits";

export function PlayerApiPanel() {
  const copy = EN.playerApi;
  return (
    <div className="player-api">
      <p>{copy.intro}</p>
      <ApiSection title={copy.receives} lines={copy.state} />
      <ApiSection title={copy.returns} lines={copy.actions} />
      <ApiSection title={copy.limits} lines={PlayerApiLimits.DEFAULT.lines()} />
    </div>
  );
}
