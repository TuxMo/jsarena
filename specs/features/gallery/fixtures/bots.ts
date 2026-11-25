import { SignedIn } from "@src/app/account/session/state";
import { ApiClient, type SessionState } from "@src/app/api/client";
import { AccountId } from "@src/core/identity/account-id";

export const entryOf = (overrides: Record<string, unknown> = {}) => ({
  id: "bot-1",
  displayName: "Gloom",
  description: "Waits beside the exit.",
  ownerHandle: "ada",
  appearance: {
    seed: 7,
    generatorVersion: 2,
    recipe: {
      silhouette: "ghost",
      paletteId: "moonlight",
      eyes: "round",
      mouth: "grin",
      accessory: "none",
    } as const,
  },
  firstPublishedAt: Date.UTC(2026, 9, 31),
  revision: 2,
  rating: 1234,
  ranked: false,
  verifiedMatches: 0,
  verifiedWins: 0,
  forkedFrom: null,
  ...overrides,
});

export const botOf = (overrides: Record<string, unknown> = {}) => ({
  ...entryOf(),
  language: "javascript",
  ownedByRequester: false,
  visibility: "public",
  source: 'function decide() { return { type: "wait" }; }',
  ...overrides,
});

export const jsonReply = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status });

export const failureReply = (code: string, status = 500) => jsonReply({ error: { code } }, status);

export type Recorded = {
  readonly path: string;
  readonly method: string;
  readonly body: unknown;
};

export type Recording = {
  readonly client: ApiClient;
  readonly requests: Recorded[];
};

export function recordingClient(
  answer: (path: string, method: string) => Response | Promise<Response>,
  session: SessionState = SignedIn.entering(AccountId.parse("u1")),
): Recording {
  const requests: Recorded[] = [];
  const client = new ApiClient(session, async (path, init) => {
    const method = init.method ?? "GET";
    const body = typeof init.body === "string" ? JSON.parse(init.body) : undefined;
    requests.push({ path, method, body });
    return answer(path, method);
  });
  return { client, requests };
}
