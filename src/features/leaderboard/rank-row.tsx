import type { RankedEntry } from "../../app/api/endpoints/listings";
import EN from "../../core/ui/locale/en.json";

export type RankRowProps = { readonly position: number; readonly entry: RankedEntry };

export function RankRow({ position, entry }: RankRowProps) {
  const { columns } = EN.leaderboard;
  return (
    <tr>
      <td data-label={columns.rank}>{position}</td>
      <td data-label={columns.bot}>{entry.displayName}</td>
      <td data-label={columns.owner}>{entry.handle}</td>
      <td data-label={columns.rating}>{entry.rating}</td>
    </tr>
  );
}
