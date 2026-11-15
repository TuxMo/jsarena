import type { RankedEntry } from "../../app/api/endpoints/listings";
import EN from "../../core/ui/locale/en.json";
import { RankRow } from "./rank-row";
export type RankingTableProps = { readonly entries: readonly RankedEntry[] };
export function RankingTable({ entries }: RankingTableProps) {
  return (
    <table className="ranking-table">
      <caption>{EN.leaderboard.caption}</caption>
      <thead>
        <ColumnHeadings />
      </thead>
      <tbody>
        <RankRows entries={entries} />
      </tbody>
    </table>
  );
}
export function RankRows({ entries }: RankingTableProps) {
  const positioned = entries.map((entry, index) => ({ entry, position: index + 1 }));
  return (
    <>
      {positioned.map(({ entry, position }) => (
        <RankRow key={position} position={position} entry={entry} />
      ))}
    </>
  );
}
export function ColumnHeadings() {
  const { columns } = EN.leaderboard;
  return (
    <tr>
      <th scope="col">{columns.rank}</th>
      <th scope="col">{columns.bot}</th>
      <th scope="col">{columns.owner}</th>
      <th scope="col">{columns.rating}</th>
    </tr>
  );
}
