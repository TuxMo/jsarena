import type { BotPage } from "../../../app/api/endpoints/published";
import EN from "../../../core/ui/locale/en.json";
import { Template } from "../../../core/ui/text/template";
import { FirstPublished } from "../entry/first-published";
import { ForkNote } from "../entry/fork-note";

export function BotFacts({ bot }: { readonly bot: BotPage }) {
  return (
    <div className="bot-facts">
      {bot.description ? <p>{bot.description}</p> : null}
      <p>{new Template(EN.published.by).fill({ handle: bot.ownerHandle })}</p>
      <FirstPublished at={bot.firstPublishedAt} />
      <p>{new Template(EN.published.rating).fill({ rating: bot.rating })}</p>
      <p>{new Template(EN.published.revision).fill({ revision: bot.revision })}</p>
      <ForkNote forkedFrom={bot.forkedFrom} />
    </div>
  );
}
