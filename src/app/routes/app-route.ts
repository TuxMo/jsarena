export class RouteParameter {
  static readonly DRAFT = new RouteParameter("draft");
  static readonly FROM = new RouteParameter("from");
  static readonly ITEM_ID = new RouteParameter("itemId");
  static readonly LESSON_ID = new RouteParameter("lessonId");
  private constructor(readonly name: string) {}
  placeholder(): string {
    return `:${this.name}`;
  }
}

export class AppRoute {
  static readonly HOME = new AppRoute("/");
  static readonly LEARN = new AppRoute("/learn");
  static readonly BATTLE = new AppRoute("/battle");
  static readonly MONSTERS = new AppRoute("/monsters");
  static readonly GALLERY = new AppRoute("/gallery");
  static readonly LEADERBOARD = new AppRoute("/leaderboard");
  static readonly ANY = new AppRoute("*");
  private constructor(private readonly text: string) {}
  path(): string {
    return this.text;
  }
  child(segment: string): string {
    return `${this.text}/${segment}`;
  }
  encodedChild(segment: string): string {
    return this.child(encodeURIComponent(segment));
  }
  pattern(parameter: RouteParameter): string {
    return this.child(parameter.placeholder());
  }
}
