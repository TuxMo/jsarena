import { BodyLimit } from "@src/core/limits/body-limit";

export type ExpectedAccess = "open" | "optional" | "required" | "owner";

export class ExpectedRoute {
  private static readonly LONG_IDENTIFIER = "x".repeat(65);

  constructor(
    readonly method: string,
    readonly path: string,
    readonly access: ExpectedAccess,
    readonly ceilingBytes: number,
  ) {}

  key(): string {
    return `${this.method} ${this.path}`;
  }

  concretePath(): string {
    return this.path.replace(/:\w+/g, ExpectedRoute.LONG_IDENTIFIER);
  }

  changesState(): boolean {
    return this.method !== "GET";
  }
}

export class ExpectedRoutes {
  constructor(private readonly members: readonly ExpectedRoute[]) {}

  static standard(): ExpectedRoutes {
    return new ExpectedRoutes([
      ...ExpectedRoutes.account(),
      ...ExpectedRoutes.sync(),
      ...ExpectedRoutes.gallery(),
      ...ExpectedRoutes.matches(),
      ...ExpectedRoutes.moderation(),
    ]);
  }

  all(): readonly ExpectedRoute[] {
    return this.members;
  }

  keys(): string[] {
    return this.members.map((member) => member.key());
  }

  withAccess(access: ExpectedAccess): readonly ExpectedRoute[] {
    return this.members.filter((member) => member.access === access);
  }

  changing(): readonly ExpectedRoute[] {
    return this.members.filter((member) => member.changesState());
  }

  reading(): readonly ExpectedRoute[] {
    return this.members.filter((member) => !member.changesState());
  }

  private static route(
    method: string,
    path: string,
    access: ExpectedAccess,
    ceiling: BodyLimit = BodyLimit.SMALL,
  ): ExpectedRoute {
    return new ExpectedRoute(method, path, access, ceiling.size().bytes());
  }

  private static account(): ExpectedRoute[] {
    return [
      ExpectedRoutes.route("GET", "/api/health", "open"),
      ExpectedRoutes.route("GET", "/api/me", "required"),
      ExpectedRoutes.route("PUT", "/api/me/handle", "required"),
      ExpectedRoutes.route("DELETE", "/api/me", "required"),
    ];
  }

  private static sync(): ExpectedRoute[] {
    return [
      ExpectedRoutes.route("GET", "/api/versions/:id", "required"),
      ExpectedRoutes.route("PUT", "/api/versions/:id", "required", BodyLimit.STRATEGY_UPLOAD),
      ExpectedRoutes.route("GET", "/api/sync/drafts", "required"),
      ExpectedRoutes.route("PUT", "/api/drafts/:key", "required"),
      ExpectedRoutes.route("GET", "/api/sync/progress", "required"),
      ExpectedRoutes.route("PUT", "/api/progress/:key", "required"),
    ];
  }

  private static gallery(): ExpectedRoute[] {
    return [
      ExpectedRoutes.route("GET", "/api/gallery", "open"),
      ExpectedRoutes.route("GET", "/api/published/:id", "optional"),
      ExpectedRoutes.route("GET", "/api/me/published", "required"),
      ExpectedRoutes.route("POST", "/api/published", "required", BodyLimit.STRATEGY_UPLOAD),
      ExpectedRoutes.route("PUT", "/api/published/:id", "required", BodyLimit.STRATEGY_UPLOAD),
      ExpectedRoutes.route("PATCH", "/api/published/:id", "required"),
      ExpectedRoutes.route("DELETE", "/api/published/:id", "required"),
    ];
  }

  private static matches(): ExpectedRoute[] {
    return [
      ExpectedRoutes.route("GET", "/api/leaderboard", "optional"),
      ExpectedRoutes.route("POST", "/api/challenges", "required"),
      ExpectedRoutes.route(
        "POST",
        "/api/challenges/:id/replay",
        "required",
        BodyLimit.REPLAY_UPLOAD,
      ),
      ExpectedRoutes.route("GET", "/api/matches/:id", "required"),
    ];
  }

  private static moderation(): ExpectedRoute[] {
    return [
      ExpectedRoutes.route("POST", "/api/reports", "required"),
      ExpectedRoutes.route("GET", "/api/owner/reports", "owner"),
      ExpectedRoutes.route("POST", "/api/owner/takedowns", "owner"),
      ExpectedRoutes.route("POST", "/api/owner/rechecks", "owner"),
    ];
  }
}
