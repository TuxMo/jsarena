import { SignedIn } from "@src/app/account/session/state";
import { ApiClient, type SessionState } from "@src/app/api/client";
import { AccountId } from "@src/core/identity/account-id";
import { RankedApi } from "@src/features/ranked/duel/api";
export type ScriptedReply = { readonly status: number; readonly body: unknown };
export type SentRequest = { readonly path: string; readonly body: unknown };
export class ScriptedServer {
  static readonly OFFER = {
    challengeId: "challenge-1",
    seed: 4242,
    expiresAt: 1_000_000,
    challenger: { itemId: "own-item", revision: 2 },
    opponent: {
      itemId: "rival-item",
      revision: 5,
      language: "javascript",
      source: "function decide() { return { type: 'wait' }; }",
    },
  };
  static readonly ACCEPTED = {
    matchId: "match-1",
    verification: "submitted",
    winner: "draw",
    engineVersion: 1,
    challengerDelta: 0,
  };
  private static readonly SIGNED_IN: SessionState = SignedIn.entering(AccountId.parse("u1"));
  static reply(status: number, body: unknown): ScriptedReply {
    return { status, body };
  }
  static refusal(code: string, retryAfterSeconds?: number): ScriptedReply {
    const error = retryAfterSeconds === undefined ? { code } : { code, retryAfterSeconds };
    return ScriptedServer.reply(429, { error });
  }
  readonly sent: SentRequest[] = [];
  readonly api: RankedApi;
  readonly #queue: ScriptedReply[];
  constructor(replies: readonly ScriptedReply[]) {
    this.#queue = [...replies];
    this.api = new RankedApi(
      new ApiClient(ScriptedServer.SIGNED_IN, (path, init) => this.#answer(path, init)),
    );
  }
  async #answer(path: string, init: RequestInit): Promise<Response> {
    this.sent.push({
      path,
      body: init.body === undefined ? undefined : JSON.parse(String(init.body)),
    });
    const next = this.#queue.shift() as ScriptedReply;
    return new Response(JSON.stringify(next.body), { status: next.status });
  }
}
