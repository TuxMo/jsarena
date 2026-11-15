import type { Hono } from "hono";
import { Access } from "../app/access/access";
import { ApplicationAssembly } from "../app/assembly";
import { type AppBindings, Endpoints } from "../app/endpoints";
import { FailureReporter } from "../app/failure-reporter";
import { RouteRegistry } from "../app/route-registry";
import type { EnvironmentAuth } from "../auth/environment-auth";
import { SessionGuard } from "../auth/session-guard";
import type { Logger } from "../logging/logger";
import { OwnerTokenGuard } from "../security/owner-token";
import { AuthMount } from "./auth-mount";
export class Composition {
  constructor(
    private readonly auth: EnvironmentAuth,
    private readonly logger: Logger,
  ) {}
  application(): Hono<AppBindings> {
    return new ApplicationAssembly(this.endpoints(), FailureReporter.standard(this.logger)).build();
  }
  private endpoints(): Endpoints {
    const access = new Access(new SessionGuard(this.auth), new OwnerTokenGuard());
    return new Endpoints([new AuthMount(this.auth), ...RouteRegistry.standard(access).routes()]);
  }
}
