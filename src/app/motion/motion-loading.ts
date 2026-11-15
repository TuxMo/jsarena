import type { SettingsBook } from "../../core/storage/settings";
import type { MotionChoice } from "./motion-choice";

export class MotionLoading {
  constructor(private readonly settings: SettingsBook) {}
  start(change: (next: (choice: MotionChoice) => MotionChoice) => void): void {
    const loading = this.settings.load();
    void loading.then((loaded) => change((choice) => choice.loaded(loaded.motion)));
  }
}
