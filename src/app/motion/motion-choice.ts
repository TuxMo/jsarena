import {
  MotionPreference,
  type MotionPreferenceName,
  MotionPreferences,
} from "../../core/storage/settings";
import { MotionLook } from "./motion-setting";

export class MotionChoice {
  static readonly INITIAL = new MotionChoice(MotionPreference.SYSTEM.name, undefined);
  constructor(
    private readonly saved: MotionPreferenceName,
    private readonly chosen: MotionPreferenceName | undefined,
  ) {}
  loaded(name: MotionPreferenceName): MotionChoice {
    return this.saved === name ? this : new MotionChoice(name, this.chosen);
  }
  chosenBy(name: MotionPreferenceName): MotionChoice {
    return new MotionChoice(this.saved, name);
  }
  look(systemPrefersReduced: boolean): MotionLook {
    const name = this.chosen ?? this.saved;
    const term = MotionPreferences.ALL.termNamed(name);
    return new MotionLook(name, term.isReduced(systemPrefersReduced));
  }
}
