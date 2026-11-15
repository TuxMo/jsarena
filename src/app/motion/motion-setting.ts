import type { MotionPreferenceName } from "../../core/storage/settings";
import type { MotionChooser } from "./motion-chooser";

export class MotionLook {
  constructor(
    private readonly name: MotionPreferenceName,
    private readonly reduced: boolean,
  ) {}
  preference(): MotionPreferenceName {
    return this.name;
  }
  isReduced(): boolean {
    return this.reduced;
  }
}

export class MotionSetting {
  constructor(
    private readonly look: MotionLook,
    private readonly chooser: MotionChooser,
  ) {}
  preference(): MotionPreferenceName {
    return this.look.preference();
  }
  isReduced(): boolean {
    return this.look.isReduced();
  }
  choose(name: MotionPreferenceName): void {
    this.chooser.choose(name);
  }
}
