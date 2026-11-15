import { ActorStatus, type Coordinates } from "../../contracts/state";
import type { PresentedActor } from "../../renderer/presentation";
import EN from "../locale/en.json";
import { Template } from "./template";

export class ActorLine {
  constructor(private readonly actor: PresentedActor) {}

  text(): string {
    const { position, label, health, maxHealth, expression } = this.actor;
    const { x, y } = position;
    const values = { label, x, y, health, maxHealth, expression: EN.expressions[expression] };
    return new Template(EN.board.actor).fill(values) + this.statusNote();
  }

  private statusNote(): string {
    const { status } = this.actor;
    if (status === ActorStatus.DEFEATED.name) {
      return EN.board.defeated;
    }
    return status === ActorStatus.FAULTED.name ? EN.board.faulted : "";
  }
}

export class HighlightLine {
  constructor(private readonly cell: Coordinates) {}

  text(): string {
    const { x, y } = this.cell;
    return new Template(EN.board.highlight).fill({ x, y });
  }
}
