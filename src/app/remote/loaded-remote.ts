import type { Remote } from "./remote";

export class LoadedRemote<Value> {
  constructor(
    private readonly current: Remote<Value>,
    private readonly again: () => void,
  ) {}
  remote(): Remote<Value> {
    return this.current;
  }
  retry(): void {
    this.again();
  }
}
