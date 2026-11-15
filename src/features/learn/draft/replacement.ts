import type { DraftControls } from "../../../app/draft/draft-controls";
import type { LessonVariant } from "../../../core/challenges/types";
import EN from "../../../core/ui/locale/en.json";
export type ReplacementViews<Shown> = {
  readonly none: () => Shown;
  readonly asked: (question: string) => Shown;
};
export abstract class Replacement {
  abstract show<Shown>(views: ReplacementViews<Shown>): Shown;
  abstract apply(controller: DraftControls, variant: LessonVariant): void;
}
export class NoReplacement extends Replacement {
  static readonly NONE = new NoReplacement();
  show<Shown>(views: ReplacementViews<Shown>): Shown {
    return views.none();
  }
  apply(): void {
    return;
  }
}
export class ResetReplacement extends Replacement {
  static readonly ASKED = new ResetReplacement();
  show<Shown>(views: ReplacementViews<Shown>): Shown {
    return views.asked(EN.learn.confirmReset);
  }
  apply(controller: DraftControls, variant: LessonVariant): void {
    controller.replace(variant.starter);
  }
}
export class SolutionReplacement extends Replacement {
  static readonly ASKED = new SolutionReplacement();
  show<Shown>(views: ReplacementViews<Shown>): Shown {
    return views.asked(EN.learn.confirmSolution);
  }
  apply(controller: DraftControls, variant: LessonVariant): void {
    controller.replace(variant.solution);
  }
}
export class ReplacementChoice {
  constructor(
    private readonly pending: Replacement,
    private readonly change: (next: Replacement) => void,
  ) {}
  show<Shown>(views: ReplacementViews<Shown>): Shown {
    return this.pending.show(views);
  }
  askReset(): void {
    this.change(ResetReplacement.ASKED);
  }
  askSolution(): void {
    this.change(SolutionReplacement.ASKED);
  }
  confirm(controller: DraftControls, variant: LessonVariant): void {
    this.pending.apply(controller, variant);
    this.change(NoReplacement.NONE);
  }
  cancel(): void {
    this.change(NoReplacement.NONE);
  }
}
