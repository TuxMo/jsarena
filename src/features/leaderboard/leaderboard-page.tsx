import type { ApiClient } from "../../app/api/client";
import "./styles.css";
import EN from "../../core/ui/locale/en.json";
import { PageHeading } from "../../core/ui/page-header";
import { OwnBots } from "./own-bots";
import { Standings } from "./standings";
import { useBoard } from "./use-board";
export type LeaderboardPageProps = { readonly client: ApiClient; readonly signedIn: boolean };
export function LeaderboardPage({ client, signedIn }: LeaderboardPageProps) {
  const board = useBoard(client);
  const own = board.own();
  return (
    <section className="leaderboard">
      <PageHeading title={EN.leaderboard.title} />
      {signedIn && own !== undefined ? <OwnBots mine={own} /> : null}
      <Standings board={board} />
    </section>
  );
}
