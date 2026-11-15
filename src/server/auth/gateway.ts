import { AccessProblem } from "../../core/problems/code";
import { ApiError } from "../problems/api-error";

type AuthHandler = { readonly handler: (request: Request) => Promise<Response> };

export class AuthGateway {
  private static readonly PREFIX = "/api/auth";
  private static readonly SERVED: ReadonlySet<string> = new Set([
    "POST /sign-in/social",
    "GET /callback/google",
    "POST /sign-out",
    "GET /get-session",
  ]);

  constructor(private readonly auth: AuthHandler) {}

  handle(request: Request): Promise<Response> {
    return this.serves(request)
      ? this.auth.handler(request)
      : Promise.resolve(ApiError.of(AccessProblem.NOT_FOUND).toResponse());
  }

  private serves(request: Request): boolean {
    const { pathname } = new URL(request.url);
    const route = pathname.slice(AuthGateway.PREFIX.length);
    return AuthGateway.SERVED.has(`${request.method} ${route}`);
  }
}
