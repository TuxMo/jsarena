import type { BotPage } from "../../../app/api/endpoints/published";
import { BotSource } from "../../../core/responses/bot-source";
import EN from "../../../core/ui/locale/en.json";

export function BotSourcePanel({ bot }: { readonly bot: BotPage }) {
  return (
    <section className="bot-source-panel" aria-labelledby="bot-source-title">
      <h2 id="bot-source-title">{EN.published.source}</h2>
      {BotSource.of(bot).show({
        published: (source) => (
          <textarea aria-label={EN.published.source} value={source} readOnly />
        ),
        withheld: () => <p>{EN.published.sourceWithheld}</p>,
      })}
    </section>
  );
}
