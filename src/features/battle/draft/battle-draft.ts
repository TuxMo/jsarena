import type { DraftControls } from "../../../app/draft/draft-controls";
import type { Challenge } from "../../../core/challenges/types";

export type BattleDraftViews<Shown> = {
  readonly loading: () => Shown;
  readonly ready: (controller: DraftControls) => Shown;
};

export class BattleDraft {
  constructor(
    private readonly controller: DraftControls | undefined,
    private readonly lesson: Challenge | undefined,
  ) {}

  show<Shown>(views: BattleDraftViews<Shown>): Shown {
    const { controller } = this;
    return controller === undefined ? views.loading() : views.ready(controller);
  }

  fromLesson(): Challenge | undefined {
    return this.lesson;
  }
}
