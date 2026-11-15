import type { ChangeTarget } from "./saved-keys";
export class SyncRelay implements ChangeTarget {
  readonly #target: Promise<ChangeTarget>;
  readonly #connect: (target: ChangeTarget) => void;
  constructor() {
    const { promise, resolve } = Promise.withResolvers<ChangeTarget>();
    this.#target = promise;
    this.#connect = resolve;
  }
  connect(target: ChangeTarget): void {
    this.#connect(target);
  }
  changed(key: string): Promise<void> {
    return this.#target.then((target) => target.changed(key));
  }
}
