import { CURRENT_GENERATOR_VERSION } from "../appearance/catalog";
import { WAIT } from "../contracts/action";
import type { AppearanceIdentity } from "../contracts/appearance";
import { DECISION_KINDS } from "../contracts/decision";
import type { Strategy } from "../contracts/strategy";
import { type Decider, runMatch } from "../engine/match/loop";
import { createArena, DEFAULT_RULES } from "../engine/match/setup";
import { COMBATANT_ROLES, type Combatant, createReplay, type Replay } from "../replay/record";
import { type StrategyRuntime, strategyDecider } from "../sandbox/strategy";
import { HERO_ID, objectiveReferee } from "./objectives";
import type { Challenge, ChallengeFixture, ChallengeVerdict } from "./types";

const PLAYER_TEAM = "player";
const HAUNT_TEAM = "haunt";
const FIXTURE_SEED = 1;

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

const waiting: Decider = {
  decide: async () => ({ decision: { kind: DECISION_KINDS.action, action: WAIT }, logs: [] }),
};

export async function evaluateChallenge(
  attempt: ChallengeAttempt,
  runtime: StrategyRuntime,
): Promise<ChallengeRun> {
  const results: FixtureResult[] = [];
  for (const fixture of attempt.challenge.fixtures) {
    results.push(await reportedFixture(attempt, fixture, runtime));
  }
  return { passed: results.every((result) => result.verdict.passed), results };
}

async function reportedFixture(
  attempt: ChallengeAttempt,
  fixture: ChallengeFixture,
  runtime: StrategyRuntime,
): Promise<FixtureResult> {
  const result = await evaluateFixture(attempt, fixture, runtime);
  attempt.onFixture?.(result);
  return result;
}

async function evaluateFixture(
  attempt: ChallengeAttempt,
  fixture: ChallengeFixture,
  runtime: StrategyRuntime,
): Promise<FixtureResult> {
  const deciders = decidersFor(attempt, fixture, runtime);
  const referee = objectiveReferee(fixture.objective);
  const match = await runMatch({ initial: arenaFor(fixture), deciders, referee });
  const replay = createReplay({
    scenario: { id: `${attempt.challenge.id}/${fixture.id}`, version: attempt.challenge.version },
    seed: FIXTURE_SEED,
    combatants: combatantsOf(attempt, fixture),
    match,
  });
  return { fixtureId: fixture.id, title: fixture.title, verdict: match.verdict, replay };
}

function arenaFor(fixture: ChallengeFixture) {
  const dummies = fixture.dummies.map((dummy) => ({
    id: dummy.id,
    team: HAUNT_TEAM,
    position: dummy.position,
    health: dummy.health,
  }));
  return createArena({
    board: { rows: fixture.board },
    placements: [{ id: HERO_ID, team: PLAYER_TEAM, position: fixture.hero }, ...dummies],
    rules: { ...DEFAULT_RULES, roundCap: fixture.roundCap },
    seed: FIXTURE_SEED,
  });
}

function decidersFor(
  attempt: ChallengeAttempt,
  fixture: ChallengeFixture,
  runtime: StrategyRuntime,
): Map<string, Decider> {
  return new Map<string, Decider>([
    [HERO_ID, strategyDecider(runtime, attempt.strategy)],
    ...fixture.dummies.map((dummy) => [dummy.id, waiting] as const),
  ]);
}

function combatantsOf(attempt: ChallengeAttempt, fixture: ChallengeFixture): Combatant[] {
  const hero = {
    actorId: HERO_ID,
    role: COMBATANT_ROLES.player,
    appearance: attempt.appearance,
    language: attempt.strategy.language,
  };
  const dummies = fixture.dummies.map((dummy) => ({
    actorId: dummy.id,
    role: COMBATANT_ROLES.dummy,
    appearance: { seed: dummy.appearanceSeed, generatorVersion: CURRENT_GENERATOR_VERSION },
    name: dummy.name,
  }));
  return [hero, ...dummies];
}
