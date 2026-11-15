import { Movers } from "./motion/movers";
import { Tweening } from "./motion/tweening";
import type { Movable, Placement } from "./motion/types";
import type { PresentedActor } from "./presentation";
import { LayerLift } from "./sprite-parts";
export class SpriteMotion {
  constructor(private readonly movable: Movable) {}
  move(actor: PresentedActor, placement: Placement): void {
    const { container, body } = this.movable;
    new Tweening(container).stop([container, body]);
    this.rest();
    Movers.ALL.move(this.movable, actor, placement);
  }
  private rest(): void {
    const { body, size } = this.movable;
    body.setPosition(0, LayerLift.of(size).offset());
    body.setAlpha(1);
  }
}
