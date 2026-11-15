import type { Connectivity, Timers } from "@src/app/sync/timing/ports";

type Scheduled = { at: number; period: number | undefined; task: () => void; live: boolean };

export class ManualTimers implements Timers {
  now = 0;
  readonly scheduled: Scheduled[] = [];
  readonly delays: number[] = [];

  after(delay: number, task: () => void): () => void {
    this.delays.push(delay);
    return this.#add({ at: this.now + delay, period: undefined, task, live: true });
  }

  every(period: number, task: () => void): () => void {
    return this.#add({ at: this.now + period, period, task, live: true });
  }

  pendingDelays(): readonly number[] {
    return this.scheduled.filter((entry) => entry.live).map((entry) => entry.at - this.now);
  }

  async advance(milliseconds: number): Promise<void> {
    const end = this.now + milliseconds;
    for (let due = this.#nextDue(end); due !== undefined; due = this.#nextDue(end)) {
      this.now = due.at;
      this.#fire(due);
      await settle();
    }
    this.now = end;
  }

  #add(entry: Scheduled): () => void {
    this.scheduled.push(entry);
    return () => {
      entry.live = false;
    };
  }

  #nextDue(end: number): Scheduled | undefined {
    const due = this.scheduled.filter((entry) => entry.live && entry.at <= end);
    return due.sort((first, second) => first.at - second.at)[0];
  }

  #fire(entry: Scheduled): void {
    entry.live = entry.period !== undefined;
    entry.at += entry.period ?? 0;
    entry.task();
  }
}

export class ManualConnectivity implements Connectivity {
  online = true;
  readonly #listeners = new Set<(online: boolean) => void>();

  isOnline(): boolean {
    return this.online;
  }

  watch(listener: (online: boolean) => void): () => void {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  }

  set(online: boolean): void {
    this.online = online;
    for (const listener of this.#listeners) {
      listener(online);
    }
  }

  watchers(): number {
    return this.#listeners.size;
  }
}

export async function settle(): Promise<void> {
  await new Promise<void>((resolve) => setTimeout(resolve, 0));
}
