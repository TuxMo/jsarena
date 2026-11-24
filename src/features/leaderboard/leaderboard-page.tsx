import type { ApiClient } from "../../app/api/client";
import "./styles.css";
import EN from "../../core/ui/locale/en.json";
import { PageHeading } from "../../core/ui/page-header";
import { LeaderboardModes } from "./modes/leaderboard-modes";
import { useBoard } from "./use-board";
export type LeaderboardPageProps = { readonly client: ApiClient; readonly signedIn: boolean };
export function LeaderboardPage({ client, signedIn }: LeaderboardPageProps) {
  const board = useBoard(client);
  return (
    <section className="leaderboard">
      <header className="leaderboard-heading">
        <PageHeading title={EN.leaderboard.title} />
      </header>
      <LeaderboardModes board={board} signedIn={signedIn} />
    </section>
  );
}
