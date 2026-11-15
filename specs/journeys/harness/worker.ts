import { Access } from "../../../src/server/app/access/access";
import { ApplicationAssembly } from "../../../src/server/app/assembly";
import { type Endpoint, Endpoints } from "../../../src/server/app/endpoints";
import { FailureReporter } from "../../../src/server/app/failure-reporter";
import { RouteRegistry } from "../../../src/server/app/route-registry";
import type { AuthEnvironment } from "../../../src/server/auth/auth-environment";
import { AuthBuilder } from "../../../src/server/auth/builder";
import { EnvironmentAuth } from "../../../src/server/auth/environment-auth";
import { AuthGateway } from "../../../src/server/auth/gateway";
import { SessionGuard } from "../../../src/server/auth/session-guard";
import type { Environment } from "../../../src/server/entry/environment";
import { ServerLogger } from "../../../src/server/logging/logger";
import { SystemIdSource } from "../../../src/server/platform/id-source";
import { OwnerTokenGuard } from "../../../src/server/security/owner-token";
import { AUTHORIZE_PATH, authorize, fromPlayerAddress, googleDouble } from "./google-double";

const instances = new WeakMap<Environment, ReturnType<AuthBuilder["build"]>>();

function authFor(environment: Environment) {
  const existing = instances.get(environment);
  if (existing !== undefined) {
    return existing;
  }
  const created = new AuthBuilder(environment as AuthEnvironment, new SystemIdSource()).build(
    googleDouble,
  );
  instances.set(environment, created);
  return created;
}

const AUTH_MOUNT: Endpoint = {
  mountOn: (app) =>
    app.all("/api/auth/*", async ({ req, env }) =>
      new AuthGateway(authFor(env)).handle(fromPlayerAddress(req.raw)),
    ),
};
const AUTHORIZE_MOUNT: Endpoint = {
  mountOn: (app) => app.all(AUTHORIZE_PATH, async ({ req }) => authorize(req.raw)),
};
const access = new Access(new SessionGuard(EnvironmentAuth.standard()), new OwnerTokenGuard());
const endpoints = new Endpoints([
  AUTH_MOUNT,
  AUTHORIZE_MOUNT,
  ...RouteRegistry.standard(access).routes(),
]);
const reporter = FailureReporter.standard(ServerLogger.toWorkerOutput().logger());
export default new ApplicationAssembly(endpoints, reporter).build();
