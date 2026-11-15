import Phaser from "phaser";
import { CombatantRole, type CombatantRoleName } from "../../replay/record";

type Graphics = Phaser.GameObjects.Graphics;
interface RoleLook {
  readonly role: CombatantRoleName;
  readonly color: number;
  draw(marker: Graphics, radius: number, y: number): void;
}
class PlayerLook implements RoleLook {
  private static readonly DIAMOND_HEIGHT = 0.35;
  readonly role = CombatantRole.PLAYER.name;
  readonly color = 0x7cf5ff;
  draw(marker: Graphics, radius: number, y: number): void {
    const half = radius * PlayerLook.DIAMOND_HEIGHT;
    marker.strokePoints(
      [
        new Phaser.Math.Vector2(0, y - half),
        new Phaser.Math.Vector2(radius, y),
        new Phaser.Math.Vector2(0, y + half),
        new Phaser.Math.Vector2(-radius, y),
      ],
      true,
    );
  }
}
abstract class BadgeLook implements RoleLook {
  abstract readonly role: CombatantRoleName;
  abstract readonly color: number;
  abstract draw(marker: Graphics, radius: number, y: number): void;
  protected halfHeight(radius: number): number {
    return radius * 0.3;
  }
}
class OpponentLook extends BadgeLook {
  readonly role = CombatantRole.OPPONENT.name;
  readonly color = 0xff7ab8;
  draw(marker: Graphics, radius: number, y: number): void {
    const half = this.halfHeight(radius);
    marker.strokeRect(-radius, y - half, radius * 2, half * 2);
  }
}
class DummyLook extends BadgeLook {
  readonly role = CombatantRole.DUMMY.name;
  readonly color = 0xb9b2cf;
  draw(marker: Graphics, radius: number, y: number): void {
    marker.strokeEllipse(0, y, radius * 2, this.halfHeight(radius) * 2);
  }
}
export class RoleLooks {
  static readonly ALL = new RoleLooks([new PlayerLook(), new OpponentLook(), new DummyLook()]);
  private constructor(private readonly members: readonly RoleLook[]) {}
  find(role: CombatantRoleName): RoleLook {
    const [match] = this.members.filter((member) => member.role === role);
    return match as RoleLook;
  }
}
