import { Link } from "react-router";
import type { ApiClient } from "../../../app/api/client";
import type { BotPage } from "../../../app/api/endpoints/published";
import { AppRoute } from "../../../app/routes/app-route";
import EN from "../../../core/ui/locale/en.json";
import { MonsterPortrait } from "../../../core/ui/monster-portrait";
import { PageHeading } from "../../../core/ui/page-header";
import { PortraitSize } from "../../../core/ui/portrait-size";
import { BotFacts } from "./bot-facts";
import { ReportButton } from "./report/button";
import { StartButton } from "./start/button";

export type BotDetailsProps = { readonly client: ApiClient; readonly bot: BotPage };

export function BotDetails({ client, bot }: BotDetailsProps) {
  return (
    <article className="bot-page">
      <PageHeading title={bot.displayName} />
      <MonsterPortrait
        appearance={bot.appearance}
        name={bot.displayName}
        size={PortraitSize.BOT_PAGE.pixels()}
      />
      <BotFacts bot={bot} />
      <StartButton bot={bot} />
      <ReportButton client={client} itemId={bot.id} />
      <Link to={AppRoute.GALLERY.path()}>{EN.published.back}</Link>
    </article>
  );
}
