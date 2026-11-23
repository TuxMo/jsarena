import { AppearanceGenerator } from "../appearance/generator";
import { ActionType } from "../contracts/action";
import type { AppearanceIdentity } from "../contracts/appearance";
import { DecisionKind, type DecisionResult } from "../contracts/decision";
import type { ArenaState } from "../contracts/state";
import type { Strategy } from "../contracts/strategy";
import { type Decider, Match, type MatchRecord } from "../engine/match/loop";
import { ArenaRules, ArenaSetup } from "../engine/match/setup";
import type { OpeningRecord } from "../replay/opening-record";
import { type Combatant, CombatantRole, type Replay, ReplayBuilder } from "../replay/record";
import { StrategyDecider, type StrategyRuntime } from "../sandbox/strategy";
import { Hero, ObjectiveReferees } from "./objectives";
import type { Challenge, ChallengeFixture, ChallengeVerdict } from "./types";
export type FixtureResult = {
  readonly fixtureId: string;
  readonly title: string;
  readonly verdict: ChallengeVerdict;
  readonly replay: Replay<ChallengeVerdict>;
};
export type ChallengeRun = { readonly passed: boolean; readonly results: readonly FixtureResult[] };
export type ChallengeAttempt = {
  readonly challenge: Challenge;
  readonly strategy: Strategy;
  readonly appearance: AppearanceIdentity;
  readonly onFixture?: (result: FixtureResult) => void;
};
class WaitingDecider implements Decider {
  async decide(): Promise<DecisionResult> {
    const action = { type: ActionType.WAIT.name };
    return { decision: { kind: DecisionKind.ACTION.name, action }, logs: [] };
  }
}
class FixtureDummies {
  private static readonly TEAM = "haunt";
  constructor(private readonly dummies: ChallengeFixture["dummies"]) {}
  placements() {
    return this.dummies.map(({ id, position, health }) => ({
      id,
      team: FixtureDummies.TEAM,
      position,
      health,
    }));
  }
  deciders(): (readonly [string, Decider])[] {
    return this.dummies.map((dummy) => [dummy.id, new WaitingDecider()] as const);
  }
  combatants(): Combatant[] {
    return this.dummies.map((dummy) => ({
      actorId: dummy.id,
      role: CombatantRole.DUMMY.name,
      appearance: AppearanceGenerator.CURRENT.create(dummy.appearanceSeed),
      name: dummy.name,
    }));
  }
}
class FixtureSetup {
  private static readonly PLAYER_TEAM = "player";
  private static readonly SEED = 1;
  constructor(
    private readonly attempt: ChallengeAttempt,
    private readonly fixture: ChallengeFixture,
  ) {}
  seed(): number {
    return FixtureSetup.SEED;
  }
  arena(): ArenaState {
    const { board, hero, roundCap, dummies } = this.fixture;
    const player = { id: Hero.ACTOR.id, team: FixtureSetup.PLAYER_TEAM, position: hero };
    const placements = [player, ...new FixtureDummies(dummies).placements()];
    const rules = ArenaRules.DEFAULT.withRoundCap(roundCap);
    return new ArenaSetup({
      board: { rows: board },
      placements,
      rules,
      seed: FixtureSetup.SEED,
    }).create();
  }
  deciders(runtime: StrategyRuntime): Map<string, Decider> {
    const hero = new StrategyDecider(runtime, this.attempt.strategy);
    const dummies = new FixtureDummies(this.fixture.dummies).deciders();
    return new Map<string, Decider>([[Hero.ACTOR.id, hero], ...dummies]);
  }
  combatants(): Combatant[] {
    const { appearance, strategy } = this.attempt;
    const role = CombatantRole.PLAYER.name;
    const hero = { actorId: Hero.ACTOR.id, role, appearance, language: strategy.language };
    return [hero, ...new FixtureDummies(this.fixture.dummies).combatants()];
  }
}
export class ChallengeOpening {
  constructor(private readonly attempt: ChallengeAttempt) {}
  record(): OpeningRecord {
    const { challenge } = this.attempt;
    const fixture = challenge.fixtures[0];
    const setup = new FixtureSetup(this.attempt, fixture);
    return { state: setup.arena(), combatants: setup.combatants() };
  }
}
export class ChallengeEvaluation {
  constructor(
    private readonly attempt: ChallengeAttempt,
    private readonly runtime: StrategyRuntime,
  ) {}
  async run(): Promise<ChallengeRun> {
    const results: FixtureResult[] = [];
    const { challenge } = this.attempt;
    for (const fixture of challenge.fixtures) {
      results.push(await this.reported(fixture));
    }
    return this.summary(results);
  }
  private summary(results: readonly FixtureResult[]): ChallengeRun {
    const verdicts = results.map(({ verdict }) => verdict);
    return { passed: verdicts.every(({ passed }) => passed), results };
  }
  private async reported(fixture: ChallengeFixture): Promise<FixtureResult> {
    const result = await this.evaluate(fixture);
    this.attempt.onFixture?.(result);
    return result;
  }
  private async evaluate(fixture: ChallengeFixture): Promise<FixtureResult> {
    const setup = new FixtureSetup(this.attempt, fixture);
    const referee = ObjectiveReferees.ALL.refereeFor(fixture.objective);
    const deciders = setup.deciders(this.runtime);
    const match = await new Match({ initial: setup.arena(), deciders, referee }).run();
    return this.result(fixture, setup, match);
  }
  private result(
    fixture: ChallengeFixture,
    setup: FixtureSetup,
    match: MatchRecord<ChallengeVerdict>,
  ): FixtureResult {
    const { challenge } = this.attempt;
    const scenario = { id: `${challenge.id}/${fixture.id}`, version: challenge.version };
    const combatants = setup.combatants();
    const replay = new ReplayBuilder({ scenario, seed: setup.seed(), combatants, match }).build();
    return { fixtureId: fixture.id, title: fixture.title, verdict: match.verdict, replay };
  }
}
