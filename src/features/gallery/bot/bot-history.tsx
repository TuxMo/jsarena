import type { BotPage } from "../../../app/api/endpoints/published";
import EN from "../../../core/ui/locale/en.json";
import { Template } from "../../../core/ui/text/template";

export function BotHistory({ bot }: { readonly bot: BotPage }) {
  const body = bot.ranked
    ? new Template(EN.published.historySummary).fill({ matches: bot.verifiedMatches })
    : EN.published.historyEmpty;
  return (
    <section className="bot-history">
      <h2>{EN.published.historyTitle}</h2>
      <p>{body}</p>
    </section>
  );
}
