import type { BotPage } from "../../../app/api/endpoints/published";
import EN from "../../../core/ui/locale/en.json";

type CompetitiveFactProps = { readonly label: string; readonly value: number };

export function CompetitiveFact({ label, value }: CompetitiveFactProps) {
  return (
    <div className="bot-competitive-fact">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

export function CompetitiveStatus({ bot }: { readonly bot: BotPage }) {
  if (!bot.ranked) {
    return <strong>{EN.published.unranked}</strong>;
  }
  return (
    <div className="bot-competitive-status">
      <strong className="bot-ranked-label">{EN.published.ranked}</strong>
      <CompetitiveFact label={EN.published.ratingLabel} value={bot.rating} />
      <CompetitiveFact label={EN.published.wins} value={bot.verifiedWins} />
      <CompetitiveFact label={EN.published.matches} value={bot.verifiedMatches} />
    </div>
  );
}
