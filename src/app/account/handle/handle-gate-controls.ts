import type { FlagControls } from "../../state/flag";
import type { HandleStanding } from "./handle-standing";
export class HandleEntry {
  constructor(
    private readonly standing: HandleStanding,
    private readonly onReady: () => void,
  ) {}
  begin(asking: FlagControls): void {
    this.standing.show({
      checking: () => this.onReady(),
      unclaimed: () => asking.raise(),
      claimed: () => this.onReady(),
    });
  }
  ready(): void {
    this.onReady();
  }
}
export class HandleGateControls {
  constructor(
    private readonly asking: FlagControls,
    private readonly entry: HandleEntry,
  ) {}
  isAsking(): boolean {
    return this.asking.isRaised();
  }
  start(): void {
    this.entry.begin(this.asking);
  }
  saved(): void {
    this.asking.lower();
    this.entry.ready();
  }
  dismiss(): void {
    this.asking.lower();
  }
}
