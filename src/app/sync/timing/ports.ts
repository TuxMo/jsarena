export type Cancel = () => void;

export interface Timers {
  after(delayMilliseconds: number, task: () => void): Cancel;
  every(periodMilliseconds: number, task: () => void): Cancel;
}

export interface Connectivity {
  isOnline(): boolean;
  watch(listener: (online: boolean) => void): Cancel;
}
