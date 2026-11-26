import type Phaser from "phaser";
import type { PresentedActor } from "../presentation";
import { Flourishes } from "./flourishes";
import { RestingLooks } from "./resting-looks";
import { Tweening } from "./tweening";
import type { Movable, Placement, RestingValues } from "./types";

interface Mover {
  readonly animated: boolean;
  move(movable: Movable, actor: PresentedActor, placement: Placement): void;
}
class Jump implements Mover {
  readonly animated = false;
  move({ container }: Movable, actor: PresentedActor, placement: Placement): void {
    const look = RestingLooks.ALL.of(actor.pose);
    this.place(container, placement, look);
  }
  private place(
    container: Phaser.GameObjects.Container,
    placement: Placement,
    look: RestingValues,
  ): void {
    const { target, scale, depth } = placement;
    container.setPosition(target.x, target.y);
    container.setAlpha(look.alpha);
    container.setScale(scale, scale * look.scaleY);
    container.setDepth(depth);
  }
}
class Glide implements Mover {
  private static readonly EASE = "Sine.easeInOut";
  readonly animated = true;
  move(movable: Movable, actor: PresentedActor, placement: Placement): void {
    const look = RestingLooks.ALL.of(actor.pose);
    const targets = movable.container;
    this.depth(targets, placement);
    this.animate(targets, placement, look);
    Flourishes.ALL.play({ movable, actor, duration: this.duration(placement) });
  }
  private animate(
    targets: Phaser.GameObjects.Container,
    placement: Placement,
    look: RestingValues,
  ): void {
    const { target, scale } = placement;
    const values = { ...target, alpha: look.alpha, scaleX: scale, scaleY: scale * look.scaleY };
    new Tweening(targets).add({
      targets,
      ...values,
      duration: this.duration(placement),
      ease: Glide.EASE,
    });
  }
  private depth(targets: Phaser.GameObjects.Container, placement: Placement): void {
    const { depth } = placement;
    targets.setDepth(depth);
  }
  private duration(placement: Placement): number {
    const { motion } = placement;
    return motion.durationMilliseconds;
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
