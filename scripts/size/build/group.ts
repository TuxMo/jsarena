export class Group {
  static readonly LANDING = new Group("Landing page");
  static readonly LAZY = new Group("Loaded on demand");
  static readonly RUNTIME = new Group("Sandbox runtime");
  readonly title: string;
  constructor(title: string) {
    this.title = title;
  }
  isLanding(): boolean {
    return this === Group.LANDING;
  }
}
