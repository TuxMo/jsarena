import { Link } from "react-router";
import type { ApiClient } from "../../../app/api/client";
import type { BotPage } from "../../../app/api/endpoints/published";
import { AppRoute } from "../../../app/routes/app-route";
import EN from "../../../core/ui/locale/en.json";
import { MonsterPortrait } from "../../../core/ui/monster-portrait";
import { PageHeading } from "../../../core/ui/page-header";
import { PortraitSize } from "../../../core/ui/portrait-size";
import { BotFacts } from "./bot-facts";
import { BotStrategy } from "./bot-history";
import { BotSourcePanel } from "./bot-source-panel";
import { CompetitiveStatus } from "./competitive-status";
import { EditButton } from "./edit/edit-button";
import { BotOverview } from "./overview";
import { ReportButton } from "./report/button";
import { StartButton } from "./start/button";

export type BotDetailsProps = {
  readonly client: ApiClient;
  readonly bot: BotPage;
  readonly onChanged: () => void;
};

export function BotDetails({ client, bot, onChanged }: BotDetailsProps) {
  return (
    <article className="bot-page">
      <header className="bot-title-rail">{EN.published.botTitle}</header>
      <aside className="bot-identity-card">
        <MonsterPortrait
          appearance={bot.appearance}
          name={bot.displayName}
          size={PortraitSize.BOT_PAGE.pixels()}
        />
        <PageHeading title={bot.displayName} />
        <BotFacts bot={bot} />
      </aside>
      <div className="bot-detail-content">
        <p className="bot-description">{bot.description || EN.published.noDescription}</p>
        <div className="bot-summary">
          <div className="bot-status-row">
            <CompetitiveStatus bot={bot} />
            {bot.ownedByRequester ? (
              <EditButton client={client} bot={bot} onSaved={onChanged} />
            ) : null}
          </div>
          <div className="bot-actions">
            <StartButton bot={bot} />
            <ReportButton client={client} itemId={bot.id} />
          </div>
        </div>
        <div className="bot-panels">
          <BotStrategy bot={bot} />
          <BotSourcePanel bot={bot} />
        </div>
        <BotOverview bot={bot} />
        <Link className="bot-back" to={AppRoute.GALLERY.path()}>
          {EN.published.back}
        </Link>
      </div>
    </article>
  );
}
