import type { GoogleCodeGrant } from "../provider/provider-port";
import type { GoogleCredentials } from "../provider/subject-only-provider";

export class TokenRequest {
  constructor(
    private readonly credentials: GoogleCredentials,
    private readonly grant: GoogleCodeGrant,
  ) {}

  form(): URLSearchParams {
    const { codeVerifier } = this.grant;
    return new URLSearchParams(
      codeVerifier ? { ...this.fields(), code_verifier: codeVerifier } : this.fields(),
    );
  }

  private fields(): Record<string, string> {
    return {
      grant_type: "authorization_code",
      code: this.grant.code,
      redirect_uri: this.grant.redirectURI,
      client_id: this.credentials.clientId,
      client_secret: this.credentials.clientSecret,
    };
  }
}
