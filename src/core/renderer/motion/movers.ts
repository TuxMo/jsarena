import type { PresentedActor } from "../presentation";
import { Flourishes } from "./flourishes";
import { RestingLooks } from "./resting-looks";
import { Tweening } from "./tweening";
import type { Movable, Placement } from "./types";

interface Mover {
  readonly animated: boolean;
  move(movable: Movable, actor: PresentedActor, placement: Placement): void;
}
class Jump implements Mover {
  readonly animated = false;
  move({ container }: Movable, actor: PresentedActor, { target }: Placement): void {
    const look = RestingLooks.ALL.of(actor.pose);
    container.setPosition(target.x, target.y);
    container.setAlpha(look.alpha);
    container.setScale(1, look.scaleY);
  }
}
class Glide implements Mover {
  private static readonly EASE = "Sine.easeInOut";
  readonly animated = true;
  move(movable: Movable, actor: PresentedActor, { target, motion }: Placement): void {
    const look = RestingLooks.ALL.of(actor.pose);
    const duration = motion.durationMilliseconds;
    const targets = movable.container;
    new Tweening(targets).add({ targets, ...target, ...look, duration, ease: Glide.EASE });
    Flourishes.ALL.play({ movable, actor, duration });
  }
}
export class Movers {
  static readonly ALL = new Movers([new Jump(), new Glide()]);
  private constructor(private readonly members: readonly Mover[]) {}
  move(movable: Movable, actor: PresentedActor, placement: Placement): void {
    const { motion } = placement;
    const [match] = this.members.filter((member) => member.animated === motion.animate);
    (match as Mover).move(movable, actor, placement);
  }
}
