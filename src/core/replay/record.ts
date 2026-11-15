import type { AppearanceIdentity } from "../contracts/appearance";
import type { ArenaState } from "../contracts/state";
import type { LanguageId } from "../contracts/strategy";
import type { TurnRecord } from "../contracts/turn";
import { ReleaseVersions } from "../contracts/versions";
import type { MatchRecord } from "../engine/match/loop";

export class CombatantRole<Name extends string = string> {
  static readonly PLAYER = new CombatantRole("player");
  static readonly OPPONENT = new CombatantRole("opponent");
  static readonly DUMMY = new CombatantRole("dummy");

  private constructor(readonly name: Name) {}

  equals(other: CombatantRole): boolean {
    return this.name === other.name;
  }
}

export type CombatantRoleName =
  | typeof CombatantRole.PLAYER.name
  | typeof CombatantRole.OPPONENT.name
  | typeof CombatantRole.DUMMY.name;

export class CombatantRoles {
  static readonly ALL = new CombatantRoles([
    CombatantRole.PLAYER,
    CombatantRole.OPPONENT,
    CombatantRole.DUMMY,
  ]);

  private constructor(private readonly members: readonly CombatantRole<CombatantRoleName>[]) {}

  names(): CombatantRoleName[] {
    return this.members.map((member) => member.name);
  }
}

export type Combatant = {
  readonly actorId: string;
  readonly role: CombatantRoleName;
  readonly appearance: AppearanceIdentity;
  readonly language?: LanguageId;
  readonly name?: string;
};
export type ScenarioReference = { readonly id: string; readonly version: number };
export type Replay<Verdict> = {
  readonly schemaVersion: number;
  readonly engineVersion: number;
  readonly scenario: ScenarioReference;
  readonly seed: number;
  readonly combatants: readonly Combatant[];
  readonly initial: ArenaState;
  readonly turns: readonly TurnRecord[];
  readonly verdict: Verdict;
};
export type ReplayInput<Verdict> = {
  readonly scenario: ScenarioReference;
  readonly seed: number;
  readonly combatants: readonly Combatant[];
  readonly match: MatchRecord<Verdict>;
};
export type ReplayFrame = { readonly turn: TurnRecord | undefined; readonly state: ArenaState };

export class ReplayBuilder<Verdict> {
  constructor(private readonly input: ReplayInput<Verdict>) {}

  build(): Replay<Verdict> {
    const { scenario, seed, match } = this.input;
    const { initial, turns, verdict } = match;
    const { schemaVersion, engineVersion } = this.versions();
    const combatants = this.snapshotOfCombatants();
    return { schemaVersion, engineVersion, scenario, seed, combatants, initial, turns, verdict };
  }

  private versions(): { schemaVersion: number; engineVersion: number } {
    const current = ReleaseVersions.CURRENT;
    return { schemaVersion: current.replaySchema(), engineVersion: current.engine() };
  }

  private snapshotOfCombatants(): Combatant[] {
    const { combatants } = this.input;
    return combatants.map((combatant) => ({
      ...combatant,
      appearance: { ...combatant.appearance },
    }));
  }
}
