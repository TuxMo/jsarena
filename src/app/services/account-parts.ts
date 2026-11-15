import type { LocalStore } from "../../core/storage/local-store";
import { AccountFlag } from "../../core/storage/sync/account-flag";
import { AccountSession } from "../account/session/account-session";
import { BrowserPage } from "../account/session/callback/browser-page";
import { AccountGateway } from "../account/session/gateway";
import { SessionStore } from "../account/session/store";
import { AccountView } from "../account/session/view";
import { ApiClient } from "../api/client";
import type { Fetcher } from "../api/transport";
import type { Services } from "./services";

export class AccountParts {
  constructor(
    private readonly store: LocalStore,
    private readonly fetcher: Fetcher,
  ) {}
  assemble(): Pick<Services, "client" | "account"> {
    const session = new SessionStore(new AccountView(), AccountFlag.signedInHint(this.store));
    const client = new ApiClient(session, this.fetcher);
    const gateway = new AccountGateway(client, new BrowserPage());
    return { client, account: new AccountSession(gateway, session) };
  }
}
