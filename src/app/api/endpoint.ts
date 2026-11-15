import { HttpMethod, type HttpMethodName } from "../../core/contracts/http-method";
import type { Shape } from "../../core/shape/shape";
import { Vocabulary, VocabularyTerm } from "../../core/vocabulary/terms";
import type { SessionState } from "./client";
import { RequestTimeout } from "./deadline";
import { ApiFailure } from "./failure";
import { Delivered, type Outcome, Refused } from "./outcome";
import { ReplyFailure } from "./reply-failure";
import { type Exchange, type Fetcher, Transport } from "./transport";
export type EndpointAccessName = "session" | "public";
export abstract class EndpointAccess extends VocabularyTerm<EndpointAccessName> {
  abstract admit(session: SessionState): void;
}
export class SessionAccess extends EndpointAccess {
  static readonly HERE = new SessionAccess("session");
  admit(session: SessionState): void {
    session.require();
  }
}
export class PublicAccess extends EndpointAccess {
  static readonly HERE = new PublicAccess("public");
  admit(): void {
    return;
  }
}
export class EndpointAccesses {
  static readonly STANDARD = new EndpointAccesses(
    new Vocabulary<EndpointAccess>([SessionAccess.HERE, PublicAccess.HERE]),
  );
  constructor(private readonly accesses: Vocabulary<EndpointAccess>) {}
  admit(name: EndpointAccessName, session: SessionState): void {
    const access = this.accesses.termNamed(name);
    access.admit(session);
  }
}
export type EndpointTerms = {
  readonly method: HttpMethodName;
  readonly path: string;
  readonly access: EndpointAccessName;
  readonly timeoutMilliseconds: number;
  readonly body?: unknown;
};
export class Endpoint<Value> {
  private static readonly JSON_HEADERS = { "content-type": "application/json" };
  constructor(
    readonly terms: EndpointTerms,
    readonly response: Shape<Value>,
  ) {}
  static read<Value>(path: string, response: Shape<Value>): Endpoint<Value> {
    const terms = {
      method: HttpMethod.GET.name,
      access: PublicAccess.HERE.name,
      timeoutMilliseconds: RequestTimeout.PATIENT.milliseconds(),
      path,
    };
    return new Endpoint(terms, response);
  }
  static withSession<Value>(
    request: Pick<EndpointTerms, "method" | "path" | "body">,
    response: Shape<Value>,
  ): Endpoint<Value> {
    const access = SessionAccess.HERE.name;
    const timeoutMilliseconds = RequestTimeout.STANDARD.milliseconds();
    return new Endpoint({ ...request, access, timeoutMilliseconds }, response);
  }
  admit(session: SessionState): void {
    EndpointAccesses.STANDARD.admit(this.terms.access, session);
  }
  async send(fetcher: Fetcher): Promise<Outcome<Value>> {
    const request = { path: this.terms.path, requestInit: this.requestInit() };
    const timeout = this.terms.timeoutMilliseconds;
    return this.interpret(await new Transport(fetcher).exchange(request, timeout));
  }
  interpret(reply: Exchange): Outcome<Value> {
    return reply.isSuccess() ? this.parse(reply) : new Refused(new ReplyFailure(reply).failure());
  }
  private parse(reply: Exchange): Outcome<Value> {
    const parsed = this.response.parse(reply.payload);
    return parsed.isAccepted()
      ? new Delivered(parsed.value())
      : new Refused(ApiFailure.RESPONSE_INVALID);
  }
  private requestInit(): RequestInit {
    const { method, body } = this.terms;
    const base = { method, credentials: "same-origin", headers: {} } as const;
    const withBody = { ...base, headers: Endpoint.JSON_HEADERS, body: JSON.stringify(body) };
    return body === undefined ? base : withBody;
  }
}
