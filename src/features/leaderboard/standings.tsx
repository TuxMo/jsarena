import EN from "../../core/ui/locale/en.json";
import type { Board } from "./board";
import { LoadFailure } from "./load-failure";
import { RankingTable } from "./ranking-table";
export type StandingsProps = { readonly board: Board };
export function Standings({ board }: StandingsProps) {
  return (
    <>
      {board.hasRows() ? <RankingTable entries={board.rows()} /> : null}
      {board.show({
        loading: () => <p role="status">{EN.leaderboard.loading}</p>,
        failed: () => <LoadFailure onRetry={() => board.loadNext()} />,
        ready: () => <BoardProgress board={board} />,
      })}
    </>
  );
}
export function BoardProgress({ board }: StandingsProps) {
  return board.hasRows() ? <ShowMore board={board} /> : <p>{EN.leaderboard.empty}</p>;
}
export function ShowMore({ board }: StandingsProps) {
  return board.hasMore() ? (
    <button type="button" onClick={() => board.loadNext()}>
      {EN.leaderboard.more}
    </button>
  ) : null;
}
