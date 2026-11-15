import { useContext } from "react";
import type { LanguageRuntimes } from "../../core/sandbox/strategy";
import type { DraftBook } from "../../core/storage/draft-book";
import type { ProfileBook } from "../../core/storage/profile";
import type { ProgressBook } from "../../core/storage/progress";
import type { SettingsBook } from "../../core/storage/settings";
import type { AccountSession } from "../account/session/account-session";
import type { ApiClient } from "../api/client";
import type { SyncPort } from "../sync/deferred/sync-port";
import type { StatusFeed } from "../sync/status";
import { ServicesScope } from "./services-scope";

export type Services = {
  readonly runtimes: LanguageRuntimes;
  readonly drafts: DraftBook;
  readonly progress: ProgressBook;
  readonly settings: SettingsBook;
  readonly profile: ProfileBook;
  readonly client: ApiClient;
  readonly account: AccountSession;
  readonly sync: SyncPort;
  readonly syncStatus: StatusFeed;
  readonly storageAvailable: boolean;
  readonly entropy: () => number;
  readonly now: () => number;
  readonly newId: () => string;
};

export function useServices(): Services {
  return useContext(ServicesScope.HERE.context).value();
}
