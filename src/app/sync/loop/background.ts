import { Duration } from "../../../core/limits/duration";
import type { Connectivity, Timers } from "../timing/ports";
import { Trigger } from "./trigger";

type Tick = () => void;
type ConnectionChange = (online: boolean) => void;
export class Background {
  private static readonly PULL_INTERVAL = Duration.minutes(1);

  readonly #pull: Trigger<Tick>;
  readonly #watch: Trigger<ConnectionChange>;
  constructor(pull: Trigger<Tick>, watch: Trigger<ConnectionChange>) {
    this.#pull = pull;
    this.#watch = watch;
  }
  static over(timers: Timers, connectivity: Connectivity): Background {
    const pull = new Trigger((tick: Tick) =>
      timers.every(Background.PULL_INTERVAL.milliseconds(), tick),
    );
    const watch = new Trigger((change: ConnectionChange) => connectivity.watch(change));
    return new Background(pull, watch);
  }
  begin(tick: Tick, change: ConnectionChange): void {
    this.#watch.arm(change);
    this.#pull.arm(tick);
  }
  cancel(): void {
    this.#watch.cancel();
    this.#pull.cancel();
  }
}
