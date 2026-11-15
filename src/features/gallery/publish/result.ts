export type ResultViews<Shown> = {
  readonly published: (itemId: string) => Shown;
  readonly rejected: (message: string) => Shown;
};

export abstract class PublishResult {
  abstract show<Shown>(views: ResultViews<Shown>): Shown;
}

export class Published extends PublishResult {
  constructor(private readonly itemId: string) {
    super();
  }

  show<Shown>(views: ResultViews<Shown>): Shown {
    return views.published(this.itemId);
  }
}

export class Rejected extends PublishResult {
  constructor(private readonly message: string) {
    super();
  }

  show<Shown>(views: ResultViews<Shown>): Shown {
    return views.rejected(this.message);
  }
}
