import type { BotPage } from "../../../app/api/endpoints/published";
import EN from "../../../core/ui/locale/en.json";
import { Template } from "../../../core/ui/text/template";
import { FirstPublished } from "../entry/first-published";
import { ForkNote } from "../entry/fork-note";

export function BotFacts({ bot }: { readonly bot: BotPage }) {
  return (
    <div className="bot-facts">
      <AppearanceFacts bot={bot} />
      <p>{new Template(EN.published.by).fill({ handle: bot.ownerHandle })}</p>
      <FirstPublished at={bot.firstPublishedAt} />
      <p>{new Template(EN.published.rating).fill({ rating: bot.rating })}</p>
      <p>{new Template(EN.published.revision).fill({ revision: bot.revision })}</p>
      <ForkNote forkedFrom={bot.forkedFrom} />
    </div>
  );
}

export function AppearanceFacts({ bot }: { readonly bot: BotPage }) {
  const { generatorVersion, recipe } = bot.appearance;
  return (
    <div className="bot-appearance-facts">
      <p>{new Template(EN.published.silhouetteFact).fill(recipe)}</p>
      <p>{new Template(EN.published.generatorFact).fill({ version: generatorVersion })}</p>
      <p>{new Template(EN.published.paletteFact).fill({ palette: recipe.paletteId })}</p>
      <p>{new Template(EN.published.accessoryFact).fill(recipe)}</p>
    </div>
  );
}
