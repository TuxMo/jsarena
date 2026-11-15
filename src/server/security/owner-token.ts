import { AccountId } from "../../core/identity/account-id";
import type { Guard } from "../app/access/policy";
import type { Environment } from "../entry/environment";
import { HeaderName } from "./header-name";
export class BearerToken {
  private static readonly PREFIX = "Bearer ";
  private static readonly NONE = "";
  private static readonly DIGEST_ALGORITHM = "SHA-256";
  private constructor(private readonly text: string) {}
  static from(request: Request): BearerToken {
    const header = HeaderName.AUTHORIZATION.in(request.headers) ?? BearerToken.NONE;
    const isBearer = header.startsWith(BearerToken.PREFIX);
    return new BearerToken(isBearer ? header.slice(BearerToken.PREFIX.length) : BearerToken.NONE);
  }
  async matches(expected: string | undefined): Promise<boolean> {
    if (expected === undefined || expected === BearerToken.NONE) {
      return false;
    }
    const [left, right] = await Promise.all([this.digest(this.text), this.digest(expected)]);
    return crypto.subtle.timingSafeEqual(left, right);
  }
  private digest(value: string): Promise<ArrayBuffer> {
    return crypto.subtle.digest(BearerToken.DIGEST_ALGORITHM, new TextEncoder().encode(value));
  }
}
export class OwnerTokenGuard implements Guard {
  private static readonly OWNER = AccountId.parse("owner");
  async principalOf(request: Request, environment: Environment): Promise<AccountId | undefined> {
    const matches = await BearerToken.from(request).matches(environment.OWNER_TOKEN);
    return matches ? OwnerTokenGuard.OWNER : undefined;
  }
}
