import type { ArenaState } from "../../../core/contracts/state";
import EN from "../../../core/ui/locale/en.json";
import type { NameOf } from "../../../core/ui/text/events";
import { Template } from "../../../core/ui/text/template";

export type HealthSummaryProps = { readonly final: ArenaState; readonly nameOf: NameOf };

export function HealthSummary({ final, nameOf }: HealthSummaryProps) {
  const { actors, rules } = final;
  const { startingHealth: maxHealth } = rules;
  return (
    <ul className="health-summary">
      {actors.map((actor) => (
        <li key={actor.id}>
          {new Template(EN.pit.health).fill({
            name: nameOf(actor.id),
            health: actor.health,
            maxHealth,
          })}
        </li>
      ))}
    </ul>
  );
}
