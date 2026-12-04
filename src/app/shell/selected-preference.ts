import {
  MotionPreference,
  type MotionPreferenceName,
  MotionPreferences,
} from "../../core/storage/settings";

export class SelectedPreference {
  constructor(private readonly value: string) {}
  name(): MotionPreferenceName {
    return MotionPreferences.ALL.find(this.value) ?? MotionPreference.SYSTEM.name;
  }
}
