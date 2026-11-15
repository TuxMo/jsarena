import type { Fetcher } from "@src/app/api/transport";
import { ServiceComposer } from "@src/app/services/composer";
import type { Services } from "@src/app/services/services";
import { LocalStore } from "@src/core/storage/local-store";
import { AccountFlag } from "@src/core/storage/sync/account-flag";
import { GET_PROFILE, GET_SESSION, json, SESSION, WITH_HANDLE } from "./account/support";
import { Cloud } from "./sync/cloud";

export type Routes = Readonly<Record<string, () => Response | Promise<Response>>>;
export type Setup = {
  readonly hinted?: boolean;
  readonly routes?: Routes;
  readonly cloud?: Cloud;
};

const created: Services[] = [];

export function disposeLaunched(): void {
  for (const services of created.splice(0)) {
    services.runtimes.dispose();
  }
}

export async function launch(setup: Setup = {}) {
  const storeName = `jsarena-spec-${crypto.randomUUID()}`;
  const cloud = setup.cloud ?? new Cloud();
  const requests: string[] = [];
  const routes: Routes = {
    [GET_SESSION]: () => json(SESSION),
    [GET_PROFILE]: WITH_HANDLE,
    ...setup.routes,
  };
  const fetcher: Fetcher = async (path, init) => {
    const key = `${init.method ?? "GET"} ${path}`;
    requests.push(key);
    return routes[key]?.() ?? cloud.fetcher(path, init);
  };
  const services = await new ServiceComposer({ storeName, fetcher }).compose();
  created.push(services);
  if (setup.hinted) {
    await AccountFlag.signedInHint(await LocalStore.open({ name: storeName })).set();
  }
  return { services, requests, cloud };
}
