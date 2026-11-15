import type { RankedEntry } from "../../app/api/endpoints/listings";

export type RankRowProps = { readonly position: number; readonly entry: RankedEntry };

export function RankRow({ position, entry }: RankRowProps) {
  return (
    <tr>
      <td>{position}</td>
      <td>{entry.displayName}</td>
      <td>{entry.handle}</td>
      <td>{entry.rating}</td>
    </tr>
  );
}
