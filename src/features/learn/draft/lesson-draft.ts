import type { DraftControls } from "../../../app/draft/draft-controls";
export type LessonDraftViews<Shown> = {
  readonly loading: () => Shown;
  readonly ready: (controller: DraftControls) => Shown;
};
export class LessonDraft {
  constructor(private readonly controller: DraftControls | undefined) {}
  show<Shown>(views: LessonDraftViews<Shown>): Shown {
    const { controller } = this;
    return controller === undefined ? views.loading() : views.ready(controller);
  }
}
