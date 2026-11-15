export type GoogleTokens = {
  readonly accessToken: string;
  readonly refreshToken?: string;
  readonly idToken?: string;
  readonly scopes?: string[];
};

export type GoogleCodeGrant = {
  readonly code: string;
  readonly redirectURI: string;
  readonly codeVerifier?: string | undefined;
};

export type GoogleTokenGrant = {
  readonly accessToken?: string | undefined;
  readonly idToken?: string | undefined;
};

export type GoogleProfile = {
  readonly subject: string;
  readonly email?: string;
  readonly name?: string;
  readonly picture?: string;
};

export interface GoogleProviderPort {
  readonly authorizationUrl: string;
  readonly exchangeCode: (grant: GoogleCodeGrant) => Promise<GoogleTokens>;
  readonly fetchProfile: (tokens: GoogleTokenGrant) => Promise<GoogleProfile | null>;
}
