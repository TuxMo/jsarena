import { EXPRESSION, type Expression } from "../appearance/catalog";
import {
  outcomeReactions,
  POSES,
  type Pose,
  type Reaction,
  reactionsFor,
} from "../appearance/reactions";
import type { AppearanceIdentity } from "../contracts/appearance";
import {
  ACTOR_STATUSES,
  type ActorState,
  type ActorStatus,
  type ArenaState,
  type Coordinates,
} from "../contracts/state";
import { step } from "../engine/space/position";
import type { Combatant, CombatantRole, ReplayFrame } from "../replay/record";

export type PresentedActor = {
  readonly actorId: string;
  readonly role: CombatantRole;
  readonly label: string;
  readonly appearance: AppearanceIdentity;
  readonly position: Coordinates;
  readonly health: number;
  readonly maxHealth: number;
  readonly status: ActorStatus;
  readonly expression: Expression;
  readonly pose?: Pose;
  readonly gaze: Coordinates;
};

export type Presentation = {
  readonly round: number;
  readonly actors: readonly PresentedActor[];
  readonly highlights: readonly Coordinates[];
};

export type PresentationInput = {
  readonly frame: ReplayFrame;
  readonly combatants: readonly Combatant[];
  readonly labels: ReadonlyMap<string, string>;
  readonly outcome?: { readonly winnerId: string | undefined };
};

const AHEAD: Coordinates = { x: 0, y: 0 };

type CastMember = { readonly combatant: Combatant; readonly actor: ActorState };

export function presentFrame(input: PresentationInput): Presentation {
  const reactions = reactionsOf(input);
  const actors = castOf(input).map((member) =>
    presentActor(input, member, ownReaction(reactions, member.actor.id)),
  );
  const highlights = reactions.flatMap((reaction) => highlightOf(reaction, input.frame.state));
  return { round: input.frame.state.round, actors, highlights };
}

function castOf(input: PresentationInput): CastMember[] {
  return input.combatants.flatMap((combatant) => {
    const actor = input.frame.state.actors.find((candidate) => candidate.id === combatant.actorId);
    return actor === undefined ? [] : [{ combatant, actor }];
  });
}

function highlightOf(reaction: Reaction, state: ArenaState): Coordinates[] {
  const target = state.actors.find((actor) => actor.id === reaction.towardActorId);
  const cell = reaction.highlightCell ?? target?.position;
  return cell === undefined ? [] : [cell];
}

function ownReaction(reactions: readonly Reaction[], actorId: string): Partial<Reaction> {
  return merged(reactions.filter((reaction) => reaction.actorId === actorId));
}

function reactionsOf(input: PresentationInput): Reaction[] {
  const turnReactions = input.frame.turn === undefined ? [] : reactionsFor(input.frame.turn);
  const ending =
    input.outcome === undefined
      ? []
      : outcomeReactions(
          input.combatants.map((combatant) => combatant.actorId),
          input.outcome.winnerId,
        );
  return [...turnReactions, ...ending];
}

function presentActor(
  input: PresentationInput,
  { combatant, actor }: CastMember,
  own: Partial<Reaction>,
): PresentedActor {
  const pose = restingPose(actor) ?? own.pose;
  return {
    actorId: actor.id,
    role: combatant.role,
    label: input.labels.get(actor.id) ?? actor.id,
    appearance: combatant.appearance,
    position: actor.position,
    health: actor.health,
    maxHealth: input.frame.state.rules.startingHealth,
    status: actor.status,
    expression: own.expression ?? restingExpression(actor),
    ...(pose === undefined ? {} : { pose }),
    gaze: gazeOf(own, actor, input.frame.state.actors),
  };
}

function merged(reactions: readonly Reaction[]): Partial<Reaction> {
  return Object.assign({}, ...reactions);
}

function restingExpression(actor: ActorState): Expression {
  return actor.status === ACTOR_STATUSES.faulted ? EXPRESSION.stunned : EXPRESSION.neutral;
}

function restingPose(actor: ActorState): Pose | undefined {
  return actor.status === ACTOR_STATUSES.defeated ? POSES.collapse : undefined;
}

function gazeOf(
  reaction: Partial<Reaction>,
  actor: ActorState,
  actors: readonly ActorState[],
): Coordinates {
  if (reaction.facing !== undefined) {
    return step(AHEAD, reaction.facing);
  }
  const target = actors.find((candidate) => candidate.id === reaction.towardActorId);
  return target === undefined ? AHEAD : directionToward(actor.position, target.position);
}

function directionToward(from: Coordinates, to: Coordinates): Coordinates {
  return { x: Math.sign(to.x - from.x), y: Math.sign(to.y - from.y) };
}
