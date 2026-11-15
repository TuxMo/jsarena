import { env } from "cloudflare:test";
import { AccountId } from "@src/core/identity/account-id";
import { Access } from "@src/server/app/access/access";
import type { Guard } from "@src/server/app/access/policy";
import { ApplicationAssembly } from "@src/server/app/assembly";
import { Endpoints } from "@src/server/app/endpoints";
import { FailureReporter } from "@src/server/app/failure-reporter";
import { BrowseRoutes } from "@src/server/gallery/browse-routes";
import { ItemRoutes } from "@src/server/gallery/item-routes";
import { PublishRoutes } from "@src/server/gallery/publish-routes";
import { ServerLogger } from "@src/server/logging/logger";
import { OwnerRoutes } from "@src/server/moderation/owner-routes";
import { ReportRoutes } from "@src/server/moderation/report-routes";
import { OwnerTokenGuard } from "@src/server/security/owner-token";
export const ORIGIN = "https://jsarena.test";
export const OWNER_TOKEN = "owner-secret";
const PLAYER_HEADER = "x-player";
const session: Guard = {
  principalOf: async (request) => {
    const subject = request.headers.get(PLAYER_HEADER);
    return subject === null ? undefined : AccountId.parse(subject);
  },
};
const access = new Access(session, new OwnerTokenGuard());
const routes = [
  ...new ReportRoutes(access).routes(),
  ...new OwnerRoutes(access).routes(),
  ...new BrowseRoutes(access).routes(),
  ...new PublishRoutes(access).routes(),
  ...new ItemRoutes(access).routes(),
];
const logger = ServerLogger.writingTo(() => undefined).logger();
const app = new ApplicationAssembly(
  new Endpoints(routes),
  FailureReporter.standard(logger),
).build();

export type Sent = { readonly status: number; readonly body: Record<string, unknown> };
export type Call = {
  readonly method?: string;
  readonly path: string;
  readonly player?: string;
  readonly token?: string;
  readonly body?: unknown;
};

function headersOf(call: Call) {
  const headers: Record<string, string> = { Origin: ORIGIN, "Content-Type": "application/json" };
  if (call.player !== undefined) {
    headers[PLAYER_HEADER] = call.player;
  }
  if (call.token !== undefined) {
    headers.Authorization = `Bearer ${call.token}`;
  }
  return headers;
}

export async function send(call: Call): Promise<Sent> {
  const payload = call.body === undefined ? {} : { body: JSON.stringify(call.body) };
  const init = { method: call.method ?? "GET", headers: headersOf(call), ...payload };
  const environment = { ...env, OWNER_TOKEN };
  const response = await app.fetch(new Request(`${ORIGIN}${call.path}`, init), environment);
  return { status: response.status, body: (await response.json()) as Record<string, unknown> };
}

export const report = (player: string, body: unknown) =>
  send({ method: "POST", path: "/api/reports", player, body });

export const ownerCall = (call: Omit<Call, "token">) => send({ ...call, token: OWNER_TOKEN });

export async function rows<Row>(query: string, ...values: unknown[]): Promise<Row[]> {
  const { results } = await env.DB.prepare(query)
    .bind(...values)
    .all<Row>();
  return results;
}
