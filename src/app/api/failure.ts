import { AccessProblem } from "../../core/problems/code";
import { ProblemMessages } from "./problem-messages";

type WaitJoin = (text: string, seconds: number) => string;

export class RetryWait {
  static readonly NONE = new RetryWait(undefined);

  private constructor(private readonly count: number | undefined) {}

  static seconds(count: number): RetryWait {
    return new RetryWait(count);
  }

  inSeconds(): number | undefined {
    return this.count;
  }

  appendedTo(text: string, join: WaitJoin): string {
    return this.count === undefined ? text : join(text, this.count);
  }
}

export class ApiFailure {
  static readonly UNREACHABLE = new ApiFailure("network.unreachable", RetryWait.NONE);
  static readonly TIMED_OUT = new ApiFailure("network.timeout", RetryWait.NONE);
  static readonly RESPONSE_INVALID = new ApiFailure("response.invalid", RetryWait.NONE);
  static readonly SESSION_ENDED = new ApiFailure(AccessProblem.AUTH_REQUIRED.name, RetryWait.NONE);

  private constructor(
    readonly code: string,
    private readonly retryWait: RetryWait,
  ) {}

  static of(code: string, retryAfterSeconds?: number): ApiFailure {
    const wait =
      retryAfterSeconds === undefined ? RetryWait.NONE : RetryWait.seconds(retryAfterSeconds);
    return new ApiFailure(code, wait);
  }

  wait(): RetryWait {
    return this.retryWait;
  }

  isSessionEnded(): boolean {
    return this.code === AccessProblem.AUTH_REQUIRED.name;
  }

  message(): string {
    return ProblemMessages.ENGLISH.messageFor(this);
  }
}

export class FailureCodes {
  private constructor(private readonly codes: ReadonlySet<string>) {}

  static of(...codes: readonly string[]): FailureCodes {
    return new FailureCodes(new Set(codes));
  }

  contains(failure: ApiFailure): boolean {
    return this.codes.has(failure.code);
  }
}
