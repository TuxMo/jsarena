import type { RankedEntry } from "../../app/api/endpoints/listings";
import { AppearanceGenerator } from "../../core/appearance/generator";
import EN from "../../core/ui/locale/en.json";
import { MonsterPortrait } from "../../core/ui/monster-portrait";

export type RankRowProps = { readonly position: number; readonly entry: RankedEntry };

export function RankRow({ position, entry }: RankRowProps) {
  const { columns } = EN.leaderboard;
  return (
    <tr>
      <td data-label={columns.rank}>{position}</td>
      <BotCell entry={entry} label={columns.bot} />
      <td className="ranking-owner" data-label={columns.owner}>
        {entry.handle}
      </td>
      <td className="ranking-rating" data-label={columns.rating}>
        {entry.rating}
      </td>
    </tr>
  );
}

export function BotCell({ entry, label }: { readonly entry: RankedEntry; readonly label: string }) {
  const appearance = AppearanceGenerator.CURRENT.create(entry.rating);
  return (
    <td className="ranking-bot" data-label={label}>
      <span aria-hidden="true">
        <MonsterPortrait name={entry.displayName} appearance={appearance} size={36} />
      </span>
      <span>{entry.displayName}</span>
    </td>
  );
}
