import type { Running } from "./session";

type Tracking = { track(key: string): Promise<void> };
type Scheduling = { changed(): void; start(): void; stop(): void };
export class SyncEngine implements Running {
  readonly #runner: Tracking;
  readonly #schedule: Scheduling;
  constructor(runner: Tracking, schedule: Scheduling) {
    this.#runner = runner;
    this.#schedule = schedule;
  }
  async track(key: string): Promise<void> {
    await this.#runner.track(key);
    this.#schedule.changed();
  }
  begin(): void {
    this.#schedule.start();
  }
  end(): void {
    this.#schedule.stop();
  }
}
