import type { BotPage } from "../../../app/api/endpoints/published";
import EN from "../../../core/ui/locale/en.json";
import { Template } from "../../../core/ui/text/template";

export function CompetitiveStatus({ bot }: { readonly bot: BotPage }) {
  if (!bot.ranked) {
    return <strong>{EN.published.unranked}</strong>;
  }
  const record = new Template(EN.published.verifiedRecord);
  return (
    <div>
      <strong>{EN.published.ranked}</strong>
      <span>{record.fill({ wins: bot.verifiedWins, matches: bot.verifiedMatches })}</span>
    </div>
  );
}
