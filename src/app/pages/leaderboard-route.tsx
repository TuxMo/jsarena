import { LeaderboardPage } from "../../features/leaderboard/leaderboard-page";
import { useAccount } from "../account/account-context";
import { useServices } from "../services/services";

export function LeaderboardRoute() {
  const { client } = useServices();
  const account = useAccount();
  return <LeaderboardPage client={client} signedIn={account.isSignedIn()} />;
}
