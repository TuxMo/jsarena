export class LessonListVisibility {
  static initially(narrow: boolean): LessonListVisibility {
    return new LessonListVisibility(!narrow);
  }
  private constructor(private readonly open: boolean) {}
  isOpen(): boolean {
    return this.open;
  }
  toggled(): LessonListVisibility {
    return new LessonListVisibility(!this.open);
  }
}
export class LessonListControls {
  constructor(
    private readonly visibility: LessonListVisibility,
    private readonly change: (next: LessonListVisibility) => void,
  ) {}
  isOpen(): boolean {
    return this.visibility.isOpen();
  }
  toggle(): void {
    this.change(this.visibility.toggled());
  }
}
