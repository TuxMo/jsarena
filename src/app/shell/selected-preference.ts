import type { ChangeEvent } from "react";
import {
  MotionPreference,
  type MotionPreferenceName,
  MotionPreferences,
} from "../../core/storage/settings";

export class SelectedPreference {
  constructor(private readonly event: ChangeEvent<HTMLSelectElement>) {}
  name(): MotionPreferenceName {
    const { value } = this.event.target;
    return MotionPreferences.ALL.find(value) ?? MotionPreference.SYSTEM.name;
  }
}
