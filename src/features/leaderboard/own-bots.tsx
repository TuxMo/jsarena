import type { OwnRanking } from "../../app/api/endpoints/listings";
import EN from "../../core/ui/locale/en.json";
import { Template } from "../../core/ui/text/template";
export type OwnBotsProps = { readonly mine: readonly OwnRanking[] };
export function OwnBots({ mine }: OwnBotsProps) {
  return (
    <section aria-labelledby="own-bots-heading">
      <h2 id="own-bots-heading">{EN.leaderboard.mineHeading}</h2>
      {mine.length === 0 ? <p>{EN.leaderboard.noneRanked}</p> : <OwnRankings mine={mine} />}
    </section>
  );
}
export function OwnRankings({ mine }: OwnBotsProps) {
  return (
    <ul>
      {mine.map((ranking) => (
        <OwnRankingItem key={ranking.displayName} ranking={ranking} />
      ))}
    </ul>
  );
}
export function OwnRankingItem({ ranking }: { readonly ranking: OwnRanking }) {
  const { displayName: name, rank, rating } = ranking;
  return <li>{new Template(EN.leaderboard.mine).fill({ name, rank, rating })}</li>;
}
