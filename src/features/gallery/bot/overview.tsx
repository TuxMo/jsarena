import { useState } from "react";
import type { BotPage } from "../../../app/api/endpoints/published";
import EN from "../../../core/ui/locale/en.json";
import { BotHistory } from "./bot-history";
import { BotSourcePanel } from "./bot-source-panel";
import { BotPane } from "./panes";

export function BotOverview({ bot }: { readonly bot: BotPage }) {
  const [pane, setPane] = useState(BotPane.OVERVIEW);
  const panes = [BotPane.OVERVIEW, BotPane.HISTORY, BotPane.SOURCE];
  return (
    <section className="bot-overview">
      <div role="tablist" aria-label="Bot details">
        {panes.map((choice) => (
          <button
            type="button"
            role="tab"
            aria-selected={choice.selected(pane)}
            key={choice.name}
            onClick={() => setPane(choice)}
          >
            {choice.label}
          </button>
        ))}
      </div>
      <div role="tabpanel">
        {pane.equals(BotPane.OVERVIEW) ? <p>{EN.published.overview}</p> : null}
        {pane.equals(BotPane.HISTORY) ? <BotHistory bot={bot} /> : null}
        {pane.equals(BotPane.SOURCE) ? <BotSourcePanel bot={bot} /> : null}
      </div>
    </section>
  );
}
