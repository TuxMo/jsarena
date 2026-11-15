import type { MotionPreferenceName, SettingsBook } from "../../core/storage/settings";
import type { MotionChoice } from "./motion-choice";

export class MotionChooser {
  constructor(
    private readonly settings: SettingsBook,
    private readonly change: (next: (choice: MotionChoice) => MotionChoice) => void,
  ) {}
  choose(name: MotionPreferenceName): void {
    this.change((choice) => choice.chosenBy(name));
    void this.settings.save({ motion: name });
  }
}
