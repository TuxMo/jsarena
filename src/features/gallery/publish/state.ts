import type { PublishResult } from "./result";

export type PublishViews<Shown> = {
  readonly idle: () => Shown;
  readonly working: () => Shown;
  readonly done: (result: PublishResult) => Shown;
};

export abstract class PublishState {
  abstract show<Shown>(views: PublishViews<Shown>): Shown;
  abstract isWorking(): boolean;
}

export class IdlePublish extends PublishState {
  static readonly IDLE = new IdlePublish();

  show<Shown>(views: PublishViews<Shown>): Shown {
    return views.idle();
  }

  isWorking(): boolean {
    return false;
  }
}

export class WorkingPublish extends PublishState {
  static readonly WORKING = new WorkingPublish();

  show<Shown>(views: PublishViews<Shown>): Shown {
    return views.working();
  }

  isWorking(): boolean {
    return true;
  }
}

export class DonePublish extends PublishState {
  constructor(private readonly result: PublishResult) {
    super();
  }

  show<Shown>(views: PublishViews<Shown>): Shown {
    return views.done(this.result);
  }

  isWorking(): boolean {
    return false;
  }
}
