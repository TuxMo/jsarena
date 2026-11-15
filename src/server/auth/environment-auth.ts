import type { Environment } from "../entry/environment";
import { SystemIdSource } from "../platform/id-source";
import type { AuthEnvironment } from "./auth-environment";
import { AuthBuilder } from "./builder";
import { GoogleProvider } from "./google/google-provider";

export type ProductionAuth = ReturnType<AuthBuilder["build"]>;

export class EnvironmentAuth {
  private static readonly REQUIRED_KEYS = [
    "BETTER_AUTH_SECRET",
    "BETTER_AUTH_URL",
    "GOOGLE_CLIENT_ID",
    "GOOGLE_CLIENT_SECRET",
  ] as const;
  private readonly instances = new WeakMap<Environment, ProductionAuth>();

  constructor(private readonly fetcher: typeof fetch) {}

  static standard(): EnvironmentAuth {
    return new EnvironmentAuth((input, requestInit) => fetch(input, requestInit));
  }

  authFor(environment: Environment): ProductionAuth {
    return this.instances.get(environment) ?? this.build(environment);
  }

  private build(environment: Environment): ProductionAuth {
    const configured = this.configured(environment);
    const port = new GoogleProvider(this.credentials(configured), this.fetcher);
    const auth = new AuthBuilder(configured, new SystemIdSource()).build(port);
    this.instances.set(environment, auth);
    return auth;
  }

  private credentials(environment: AuthEnvironment) {
    return {
      clientId: environment.GOOGLE_CLIENT_ID,
      clientSecret: environment.GOOGLE_CLIENT_SECRET,
    };
  }

  private configured(environment: Environment): AuthEnvironment {
    if (EnvironmentAuth.REQUIRED_KEYS.some((key) => environment[key] === undefined)) {
      throw new Error("auth is not configured");
    }
    return environment as AuthEnvironment;
  }
}
