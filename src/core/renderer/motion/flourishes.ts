import { Pose, type PoseName } from "../../appearance/reactions";
import type { PresentedActor } from "../presentation";
import { LayerLift } from "../sprite-parts";
import { type TweenConfig, Tweening } from "./tweening";
import type { Movable } from "./types";
export type Beat = {
  readonly movable: Movable;
  readonly actor: PresentedActor;
  readonly duration: number;
};
interface Flourish {
  readonly poses: readonly PoseName[];
  tween(beat: Beat): TweenConfig;
}
class Lunge implements Flourish {
  private static readonly REACH = 0.18;
  readonly poses = [Pose.LUNGE.name, Pose.BUMP.name];
  tween({ movable, actor, duration }: Beat): TweenConfig {
    const { body, size } = movable;
    const { gaze } = actor;
    return {
      targets: body,
      x: gaze.x * size * Lunge.REACH,
      y: gaze.y * size * Lunge.REACH + LayerLift.of(size).offset(),
      duration: duration / 2,
      yoyo: true,
    };
  }
}
class Hit implements Flourish {
  private static readonly ALPHA = 0.3;
  readonly poses = [Pose.HIT.name];
  tween({ movable, duration }: Beat): TweenConfig {
    const { body } = movable;
    return { targets: body, alpha: Hit.ALPHA, duration: duration / 4, yoyo: true, repeat: 1 };
  }
}
class VictoryHop implements Flourish {
  private static readonly HOP = 0.18;
  readonly poses = [Pose.VICTORY.name];
  tween({ movable, duration }: Beat): TweenConfig {
    const { body, size } = movable;
    const height = LayerLift.of(size).raisedBy(VictoryHop.HOP);
    return { targets: body, y: height, duration: duration / 2, yoyo: true, repeat: 2 };
  }
}
export class Flourishes {
  static readonly ALL = new Flourishes([new Lunge(), new Hit(), new VictoryHop()]);
  private constructor(private readonly members: readonly Flourish[]) {}
  play(beat: Beat): void {
    const { movable, actor } = beat;
    const { pose } = actor;
    const matching = this.members.filter(({ poses }) => pose !== undefined && poses.includes(pose));
    for (const flourish of matching) {
      new Tweening(movable.container).add(flourish.tween(beat));
    }
  }
}
