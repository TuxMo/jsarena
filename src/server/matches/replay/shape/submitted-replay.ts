import { ReleaseVersions } from "../../../../core/contracts/versions";
import { SeedShape } from "../../../../core/random/seed";
import { ArrayShape, LiteralShape } from "../../../../core/shape/collections";
import { ExactShape } from "../../../../core/shape/exact";
import { IntegerShape, NumberBounds } from "../../../../core/shape/numbers";
import type { ParsedOf } from "../../../../core/shape/shape";
import { ReferenceShape } from "../../../../core/shape/text";
import { ArenaShape } from "./arena";
import { CombatantShape } from "./combatant";
import { CountShape } from "./count";
import { TurnShape } from "./turn";
import { VerdictShape } from "./verdict";

export class SubmittedReplayShape {
  private static readonly MAXIMUM_TURNS = 20_000;
  private static readonly COMBATANTS_PER_MATCH = 2;
  private readonly shape = new ExactShape({
    schemaVersion: new LiteralShape(ReleaseVersions.CURRENT.replaySchema()),
    engineVersion: new IntegerShape(NumberBounds.POSITIVE_INTEGER),
    scenario: new ExactShape({ id: new ReferenceShape(), version: new CountShape(1) }),
    seed: new SeedShape(),
    combatants: new ArrayShape(new CombatantShape(), SubmittedReplayShape.COMBATANTS_PER_MATCH),
    initial: new ArenaShape(),
    turns: new ArrayShape(new TurnShape(), SubmittedReplayShape.MAXIMUM_TURNS),
    verdict: new VerdictShape(),
  });

  parse(candidate: unknown) {
    return this.shape.parse(candidate);
  }
}

export type SubmittedReplay = ParsedOf<SubmittedReplayShape>;
