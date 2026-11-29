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
        <div className="leaderboard-wide-title">
          <PageHeading title={EN.leaderboard.title} />
        </div>
        <h1 className="leaderboard-tablet-title">{EN.leaderboard.tabletTitle}</h1>
        <h1 className="leaderboard-phone-title">{EN.leaderboard.mobileTitle}</h1>
      </header>
      <LeaderboardModes board={board} signedIn={signedIn} />
    </section>
  );
}
