import type { BotPage } from "../../../../app/api/endpoints/published";
import { useFlag } from "../../../../app/state/use-flag";
import EN from "../../../../core/ui/locale/en.json";
import { useStart } from "./use-start";

export function StartButton({ bot }: { readonly bot: BotPage }) {
  const failure = useFlag();
  const start = useStart();
  return (
    <div className="bot-start">
      <button type="button" onClick={() => void start.run(bot, failure)}>
        {EN.published.start}
      </button>
      {failure.isRaised() && <p role="alert">{EN.published.startFailed}</p>}
    </div>
  );
}
