import type { Hono } from "hono";
import { HttpMethod } from "../../core/contracts/http-method";
import { BodyLimit } from "../../core/limits/body-limit";
import type { AppBindings, Endpoint } from "../app/endpoints";
import type { EnvironmentAuth } from "../auth/environment-auth";
import { AuthGateway } from "../auth/gateway";
import { BodyCeiling } from "../security/body-ceiling";
import type { Environment } from "./environment";
export class AuthMount implements Endpoint {
  private static readonly PATH = "/api/auth/*";
  private static readonly BODYLESS_METHODS: readonly string[] = [HttpMethod.GET.name, "HEAD"];
  private readonly ceiling = new BodyCeiling(BodyLimit.SMALL.size());
  constructor(private readonly auth: EnvironmentAuth) {}
  mountOn(app: Hono<AppBindings>): void {
    app.all(AuthMount.PATH, ({ req, env }) => this.handle(req.raw, env));
  }
  private async handle(request: Request, environment: Environment): Promise<Response> {
    const gateway = new AuthGateway(this.auth.authFor(environment));
    return gateway.handle(await this.withinCeiling(request));
  }
  private async withinCeiling(request: Request): Promise<Request> {
    if (AuthMount.BODYLESS_METHODS.includes(request.method)) {
      return request;
    }
    const body = await this.ceiling.read(request.clone());
    return new Request(request, { body });
  }
}
