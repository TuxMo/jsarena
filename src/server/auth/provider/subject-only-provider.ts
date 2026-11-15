import type { GenericOAuthConfig } from "better-auth/plugins/generic-oauth";
import { PlaceholderIdentity } from "../placeholder-identity";
import type { GoogleProviderPort, GoogleTokenGrant } from "./provider-port";

export type GoogleCredentials = { readonly clientId: string; readonly clientSecret: string };

export class SubjectOnlyProvider {
  private static readonly PROVIDER_ID = "google";
  private static readonly SCOPES = ["openid"];

  constructor(
    private readonly port: GoogleProviderPort,
    private readonly credentials: GoogleCredentials,
  ) {}

  config(): GenericOAuthConfig {
    return {
      ...this.credentials,
      providerId: SubjectOnlyProvider.PROVIDER_ID,
      authorizationUrl: this.port.authorizationUrl,
      scopes: SubjectOnlyProvider.SCOPES,
      getToken: (grant) => this.port.exchangeCode(grant),
      getUserInfo: (tokens) => this.userInfo(tokens),
    };
  }

  private async userInfo(tokens: GoogleTokenGrant) {
    const profile = await this.port.fetchProfile(tokens);
    return profile && this.subjectOnly(profile.subject);
  }

  private subjectOnly(subject: string) {
    const identity = PlaceholderIdentity.PLAYER;
    return {
      id: subject,
      name: identity.name(),
      email: identity.emailFor("subject"),
      emailVerified: false,
    };
  }
}
