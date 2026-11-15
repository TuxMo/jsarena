import type { IdSource } from "../platform/id-source";
import { PlaceholderIdentity } from "./placeholder-identity";

export class IdentityHooks {
  private static readonly NO_TOKENS = {
    accessToken: null,
    refreshToken: null,
    idToken: null,
    accessTokenExpiresAt: null,
    refreshTokenExpiresAt: null,
    scope: null,
  };
  private static readonly NO_NETWORK_IDENTITY = { ipAddress: null, userAgent: null };

  constructor(private readonly ids: IdSource) {}

  hooks() {
    const noTokens = this.supplying(IdentityHooks.NO_TOKENS);
    return {
      user: { create: { before: () => this.placeholderUser() } },
      account: { create: { before: noTokens }, update: { before: noTokens } },
      session: { create: { before: this.supplying(IdentityHooks.NO_NETWORK_IDENTITY) } },
    };
  }

  private supplying<Data>(data: Data) {
    return async () => ({ data });
  }

  private async placeholderUser() {
    const id = this.ids.newId();
    const identity = PlaceholderIdentity.PLAYER;
    return { data: { id, name: identity.name(), email: identity.emailFor(id), image: null } };
  }
}
