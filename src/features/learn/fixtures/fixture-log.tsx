import { useMemo } from "react";
import type { FixtureResult } from "../../../core/challenges/evaluate";
import { EventLog } from "../../../core/ui/event-log";
import { CombatantLanguages } from "../../../core/ui/text/languages";
import { FixtureLabels } from "./fixture-labels";

export function FixtureLog({ result }: { readonly result: FixtureResult }) {
  const { combatants, turns } = result.replay;
  const names = useMemo(() => new FixtureLabels(result), [result]);
  const languages = useMemo(() => new CombatantLanguages(combatants), [combatants]);
  return <EventLog turns={turns} nameOf={(id) => names.nameOf(id)} languageOf={languages} />;
}
