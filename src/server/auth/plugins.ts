import { customSession } from "better-auth/plugins/custom-session";
import { genericOAuth } from "better-auth/plugins/generic-oauth";
import type { AuthEnvironment } from "./auth-environment";
import { DeadlinePort } from "./provider/deadline-port";
import type { GoogleProviderPort } from "./provider/provider-port";
import { SubjectOnlyProvider } from "./provider/subject-only-provider";

export class AuthPlugins {
  constructor(private readonly environment: AuthEnvironment) {}

  googleSignIn(port: GoogleProviderPort) {
    const provider = new SubjectOnlyProvider(DeadlinePort.standard(port), this.credentials());
    return genericOAuth({ config: [provider.config()] });
  }

  publicSession() {
    return customSession(async ({ user, session }) => ({
      user: { id: user.id },
      session: { expiresAt: session.expiresAt },
    }));
  }

  private credentials() {
    return {
      clientId: this.environment.GOOGLE_CLIENT_ID,
      clientSecret: this.environment.GOOGLE_CLIENT_SECRET,
    };
  }
}
