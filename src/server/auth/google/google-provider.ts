import { HttpMethod } from "../../../core/contracts/http-method";
import { RecordShape } from "../../../core/shape/records";
import type {
  GoogleCodeGrant,
  GoogleProfile,
  GoogleProviderPort,
  GoogleTokenGrant,
  GoogleTokens,
} from "../provider/provider-port";
import type { GoogleCredentials } from "../provider/subject-only-provider";
import { IdToken } from "./id-token";
import { TokenRequest } from "./token-request";

export class TokenExchangeError extends Error {}

export class GoogleProvider implements GoogleProviderPort {
  private static readonly AUTHORIZATION_URL = "https://accounts.google.com/o/oauth2/v2/auth";
  private static readonly TOKEN_URL = "https://oauth2.googleapis.com/token";
  private static readonly FORM_HEADERS = { "content-type": "application/x-www-form-urlencoded" };

  constructor(
    private readonly credentials: GoogleCredentials,
    private readonly fetcher: typeof fetch,
  ) {}

  get authorizationUrl(): string {
    return GoogleProvider.AUTHORIZATION_URL;
  }

  async exchangeCode(grant: GoogleCodeGrant): Promise<GoogleTokens> {
    const response = await this.post(new TokenRequest(this.credentials, grant).form());
    if (!response.ok) {
      throw new TokenExchangeError();
    }
    return this.tokensOf(await response.json());
  }

  async fetchProfile({ idToken }: GoogleTokenGrant): Promise<GoogleProfile | null> {
    const subject = new IdToken(idToken).subject(this.credentials.clientId);
    return subject === null ? null : { subject };
  }

  private post(body: URLSearchParams): Promise<Response> {
    return this.fetcher(GoogleProvider.TOKEN_URL, {
      method: HttpMethod.POST.name,
      headers: GoogleProvider.FORM_HEADERS,
      body,
    });
  }

  private tokensOf(body: unknown): GoogleTokens {
    const parsed = new RecordShape().parse(body);
    const { access_token: accessToken, id_token: idToken } = parsed.isAccepted()
      ? parsed.value()
      : {};
    if (
      typeof accessToken !== "string" ||
      !(idToken === undefined || typeof idToken === "string")
    ) {
      throw new TokenExchangeError();
    }
    return idToken === undefined ? { accessToken } : { accessToken, idToken };
  }
}
