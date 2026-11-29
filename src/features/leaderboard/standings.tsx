import { AppRoute } from "../../app/routes/app-route";
import trophy from "../../assets/interface/leaderboard-trophy.png";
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
  return board.hasRows() ? <ShowMore board={board} /> : <EmptyStandings />;
}
export function EmptyStandings() {
  return (
    <section className="leaderboard-vacancy">
      <p className="leaderboard-vacancy-title">{EN.leaderboard.mobileTitle}</p>
      <img src={trophy} alt="" />
      <h2>{EN.leaderboard.empty}</h2>
      <p>{EN.leaderboard.emptyDetail}</p>
      <VacancyColumns />
      <a className="primary-action" href={AppRoute.GALLERY.path()}>
        {EN.leaderboard.emptyAction}
      </a>
    </section>
  );
}
export function VacancyColumns() {
  const { columns } = EN.leaderboard;
  return (
    <fieldset className="leaderboard-vacancy-columns" aria-label={EN.leaderboard.emptyColumnsLabel}>
      <span>{columns.rank}</span>
      <span>{columns.bot}</span>
      <span>{columns.owner}</span>
      <span>{columns.rating}</span>
    </fieldset>
  );
}
export function ShowMore({ board }: StandingsProps) {
  return board.hasMore() ? (
    <button type="button" onClick={() => board.loadNext()}>
      {EN.leaderboard.more}
    </button>
  ) : null;
}
