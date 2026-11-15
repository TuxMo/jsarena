import type { Running } from "./session";
export class Holding implements Running {
  readonly #running: Running;
  readonly #keys = new Set<string>();
  constructor(running: Running) {
    this.#running = running;
  }
  track(key: string): Promise<void> {
    this.#keys.add(key);
    return Promise.resolve();
  }
  begin(): void {
    this.#running.begin();
    for (const key of this.#keys) {
      void this.#running.track(key);
    }
    this.#keys.clear();
  }
  end(): void {
    this.#running.end();
  }
  released(): Running {
    this.begin();
    return this.#running;
  }
  abandoned(): Running {
    this.end();
    return this.#running;
  }
}
