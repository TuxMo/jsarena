import { type Context, Hono, type Next } from "hono";
import { AccessProblem } from "../../core/problems/code";
import type { Environment } from "../entry/environment";
import { ApiError } from "../problems/api-error";
import { ApiPrefix } from "../security/api-prefix";
import { SecurityHeaders } from "../security/security-headers";
import type { AppBindings, Endpoint } from "./endpoints";
import type { FailureReporter } from "./failure-reporter";
import { StaticAssets } from "./static-assets";
export class ApplicationAssembly {
  constructor(
    private readonly endpoints: Endpoint,
    private readonly reporter: FailureReporter,
  ) {}
  build(): Hono<AppBindings> {
    const app = new Hono<AppBindings>();
    this.secured(app);
    this.endpoints.mountOn(app);
    this.fallbacks(app);
    return app.onError((error, { req }) => this.reporter.respond(error, req.routePath));
  }
  private secured(app: Hono<AppBindings>): void {
    const headers = SecurityHeaders.standard();
    app.use("*", async (context, next) => {
      await this.contained(context, next);
      const { req } = context;
      context.res = headers.applyTo(context.res, req.raw);
    });
  }
  private async contained(context: Context<AppBindings>, next: Next): Promise<void> {
    try {
      await next();
    } catch (thrown) {
      const { req } = context;
      context.res = this.reporter.respond(thrown, req.routePath);
    }
  }
  private fallbacks(app: Hono<AppBindings>): void {
    app.all(ApiPrefix.API.pattern(), () => ApiError.of(AccessProblem.NOT_FOUND).toResponse());
    app.all("*", ({ req, env }) => this.asset(env, req.raw));
  }
  private asset(environment: Environment, request: Request): Promise<Response> {
    return new StaticAssets(environment.ASSETS).fetch(request);
  }
}
