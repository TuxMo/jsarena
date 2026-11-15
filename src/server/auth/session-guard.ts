import { AccountId } from "../../core/identity/account-id";
import type { Guard } from "../app/access/policy";
import type { Environment } from "../entry/environment";
import type { EnvironmentAuth } from "./environment-auth";

export class SessionGuard implements Guard {
  constructor(private readonly directory: EnvironmentAuth) {}

  async principalOf(request: Request, environment: Environment): Promise<AccountId | undefined> {
    const { api } = this.directory.authFor(environment);
    const session = await api.getSession({ headers: request.headers });
    return session === null ? undefined : this.accountOf(session.user);
  }

  private accountOf(user: { readonly id: string }): AccountId {
    return AccountId.parse(user.id);
  }
}
