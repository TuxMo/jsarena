import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { drizzle } from "drizzle-orm/d1";
import * as schema from "../db/schema/auth";
import type { IdSource } from "../platform/id-source";
import type { AuthEnvironment } from "./auth-environment";
import { IdentityHooks } from "./identity-hooks";
import { AuthPlugins } from "./plugins";
import type { GoogleProviderPort } from "./provider/provider-port";
import { AuthSettings } from "./settings";

export class AuthBuilder {
  constructor(
    private readonly environment: AuthEnvironment,
    private readonly ids: IdSource,
  ) {}

  build(port: GoogleProviderPort) {
    const settings = new AuthSettings(this.environment);
    const plugins = new AuthPlugins(this.environment);
    return betterAuth({
      database: this.database(),
      secret: settings.secret(),
      baseURL: settings.baseURL(),
      trustedOrigins: settings.trustedOrigins(),
      session: settings.session(),
      rateLimit: settings.rateLimit(),
      advanced: settings.advanced(),
      account: { accountLinking: { enabled: false } },
      databaseHooks: new IdentityHooks(this.ids).hooks(),
      plugins: [plugins.googleSignIn(port), plugins.publicSession()],
    });
  }

  private database() {
    return drizzleAdapter(drizzle(this.environment.DB), { provider: "sqlite", schema });
  }
}
