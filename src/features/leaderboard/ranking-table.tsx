import type { RankedEntry } from "../../app/api/endpoints/listings";
import { AppearanceGenerator } from "../../core/appearance/generator";
import EN from "../../core/ui/locale/en.json";
import { MonsterPortrait } from "../../core/ui/monster-portrait";
import { RankRow } from "./rank-row";
export type RankingTableProps = { readonly entries: readonly RankedEntry[] };
export function RankingTable({ entries }: RankingTableProps) {
  return (
    <>
      <RankingPodium entries={entries} />
      <table className="ranking-table">
        <caption>{EN.leaderboard.caption}</caption>
        <thead>
          <ColumnHeadings />
        </thead>
        <tbody>
          <RankRows entries={entries} />
        </tbody>
      </table>
    </>
  );
}
export function RankingPodium({ entries }: RankingTableProps) {
  const leaders = entries.slice(0, 3);
  return (
    <ol className="ranking-podium" aria-label="Leading monsters">
      {leaders.map((entry, index) => (
        <PodiumEntry key={entry.handle} entry={entry} position={index + 1} />
      ))}
    </ol>
  );
}
export function PodiumEntry({
  entry,
  position,
}: {
  readonly entry: RankedEntry;
  readonly position: number;
}) {
  const generator = AppearanceGenerator.CURRENT;
  const appearance = generator.create(entry.rating);
  return (
    <li>
      <span className="podium-rank">{position}</span>
      <MonsterPortrait name={entry.displayName} appearance={appearance} size={112} />
      <strong>{entry.displayName}</strong>
      <span>@{entry.handle}</span>
      <b>{entry.rating}</b>
    </li>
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
