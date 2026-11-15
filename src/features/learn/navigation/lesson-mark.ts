import EN from "../../../core/ui/locale/en.json";
export class LessonMark {
  constructor(
    private readonly current: boolean,
    private readonly done: boolean,
  ) {}
  text(): string {
    if (this.done) {
      return EN.learn.markCompleted;
    }
    return this.current ? EN.learn.markCurrent : EN.learn.markOpen;
  }
}
