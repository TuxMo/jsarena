import { Expression, type ExpressionName } from "../appearance/expression";
import { Pose, type PoseName, type Reaction, Reactions } from "../appearance/reactions";
import type { DirectionName } from "../contracts/action";
import type { AppearanceIdentity } from "../contracts/appearance";
import {
  type ActorState,
  ActorStatus,
  type ActorStatusName,
  type ArenaState,
  type Coordinates,
} from "../contracts/state";
import { Position } from "../engine/space/position";
import type { Combatant, CombatantRoleName, ReplayFrame } from "../replay/record";
export type PresentedActor = {
  readonly actorId: string;
  readonly role: CombatantRoleName;
  readonly label: string;
  readonly appearance: AppearanceIdentity;
  readonly position: Coordinates;
  readonly health: number;
  readonly maxHealth: number;
  readonly status: ActorStatusName;
  readonly expression: ExpressionName;
  readonly pose?: PoseName;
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
type CastMember = { readonly combatant: Combatant; readonly actor: ActorState };
type ActorIdentity = Omit<PresentedActor, "expression" | "pose" | "gaze">;
class Gaze {
  private static readonly AHEAD: Coordinates = { x: 0, y: 0 };
  constructor(
    private readonly actor: ActorState,
    private readonly actors: readonly ActorState[],
  ) {}
  of(reaction: Partial<Reaction>): Coordinates {
    if (reaction.facing !== undefined) {
      return this.facing(reaction.facing);
    }
    const target = this.actors.find((candidate) => candidate.id === reaction.towardActorId);
    return target === undefined ? Gaze.AHEAD : this.toward(target.position);
  }
  private facing(direction: DirectionName): Coordinates {
    const ahead = Position.of(Gaze.AHEAD).stepped(direction);
    return ahead.coordinates();
  }
  private toward(to: Coordinates): Coordinates {
    const from = this.actor.position;
    return { x: Math.sign(to.x - from.x), y: Math.sign(to.y - from.y) };
  }
}
class FrameReactions {
  private constructor(private readonly reactions: readonly Reaction[]) {}
  static of(input: PresentationInput): FrameReactions {
    const { frame, combatants, outcome } = input;
    const turn = frame.turn === undefined ? [] : Reactions.ALL.forTurn(frame.turn);
    const actorIds = combatants.map((combatant) => combatant.actorId);
    const ending =
      outcome === undefined ? [] : Reactions.ALL.forOutcome(actorIds, outcome.winnerId);
    return new FrameReactions([...turn, ...ending]);
  }
  forActor(actorId: string): Partial<Reaction> {
    const own = this.reactions.filter((reaction) => reaction.actorId === actorId);
    return Object.assign({}, ...own);
  }
  highlights(actors: readonly ActorState[]): Coordinates[] {
    return this.reactions.flatMap((reaction) => this.highlightOf(reaction, actors));
  }
  private highlightOf(reaction: Reaction, actors: readonly ActorState[]): Coordinates[] {
    const target = actors.find((actor) => actor.id === reaction.towardActorId);
    const cell = reaction.highlightCell ?? target?.position;
    return cell === undefined ? [] : [cell];
  }
}
class ActorPresentation {
  constructor(
    private readonly input: PresentationInput,
    private readonly member: CastMember,
  ) {}
  present(own: Partial<Reaction>): PresentedActor {
    const pose = this.restingPose() ?? own.pose;
    const { actors } = this.state();
    return {
      ...this.identity(),
      expression: own.expression ?? this.restingExpression(),
      ...(pose === undefined ? {} : { pose }),
      gaze: new Gaze(this.member.actor, actors).of(own),
    };
  }
  private identity(): ActorIdentity {
    const { combatant, actor } = this.member;
    const { labels } = this.input;
    const { rules } = this.state();
    return {
      actorId: actor.id,
      role: combatant.role,
      label: labels.get(actor.id) ?? actor.id,
      appearance: combatant.appearance,
      position: actor.position,
      health: actor.health,
      maxHealth: rules.startingHealth,
      status: actor.status,
    };
  }
  private state(): ArenaState {
    const { frame } = this.input;
    return frame.state;
  }
  private restingExpression(): ExpressionName {
    const { actor } = this.member;
    return actor.status === ActorStatus.FAULTED.name
      ? Expression.STUNNED.name
      : Expression.NEUTRAL.name;
  }
  private restingPose(): PoseName | undefined {
    const { actor } = this.member;
    return actor.status === ActorStatus.DEFEATED.name ? Pose.COLLAPSE.name : undefined;
  }
}
export class FramePresentation {
  private constructor(private readonly input: PresentationInput) {}
  static of(input: PresentationInput): FramePresentation {
    return new FramePresentation(input);
  }
  present(): Presentation {
    const { state } = this.input.frame;
    const reactions = FrameReactions.of(this.input);
    const actors = this.cast().map((member) => this.presentMember(member, reactions));
    return { round: state.round, actors, highlights: reactions.highlights(state.actors) };
  }
  private presentMember(member: CastMember, reactions: FrameReactions): PresentedActor {
    const { actor } = member;
    return new ActorPresentation(this.input, member).present(reactions.forActor(actor.id));
  }
  private cast(): CastMember[] {
    const { combatants, frame } = this.input;
    const { actors } = frame.state;
    return combatants.flatMap((combatant) => {
      const actor = actors.find((candidate) => candidate.id === combatant.actorId);
      return actor === undefined ? [] : [{ combatant, actor }];
    });
  }
}
