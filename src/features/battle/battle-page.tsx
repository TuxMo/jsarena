import { Loading } from "../../app/shell/loading";
import EN from "../../core/ui/locale/en.json";
import { BattleArena } from "./battle-arena";
import { useBattleDraft } from "./draft/use-battle-draft";

export function BattlePage() {
  const draft = useBattleDraft();
  const fromLesson = draft.fromLesson();
  return (
    <>
      {draft.show({
        loading: () => <Loading text={EN.workbench.loading} />,
        ready: (controller) => <BattleArena controller={controller} fromLesson={fromLesson} />,
      })}
    </>
  );
}
