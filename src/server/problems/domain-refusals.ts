import { IdentityRejected } from "../../core/identity/identity-rejected";
import { RateLimited } from "../../core/limits/rate-limited";
import {
  AccessProblem,
  ChallengeProblem,
  PublishProblem,
  ShapeProblem,
} from "../../core/problems/code";
import { DuplicateSource, NoChange } from "../../core/publish/refusals";
import { ReplayRejected } from "../../core/ranked/replay-rejected";
import { HandleTaken } from "../accounts/handle-taken";
import { PairLimited } from "../matches/pair-limited";
import { PayloadTooLargeError } from "../security/body-ceiling";
import { ApiError } from "./api-error";
import type { FailureTranslator } from "./failure-mapper";

type Refusal = ApiError | undefined;
export class DomainRefusals implements FailureTranslator {
  refusalFor(failure: unknown): Refusal {
    return (
      this.fromRate(failure) ??
      this.fromPair(failure) ??
      this.fromRules(failure) ??
      this.fromBody(failure)
    );
  }
  private fromRate(failure: unknown): Refusal {
    const retry = failure instanceof RateLimited ? failure.retryAfterSeconds : undefined;
    return failure instanceof RateLimited
      ? ApiError.of(AccessProblem.RATE_LIMITED, retry)
      : undefined;
  }
  private fromPair(failure: unknown): Refusal {
    return failure instanceof PairLimited
      ? ApiError.of(ChallengeProblem.PAIR_LIMIT, failure.retryAfterSeconds)
      : undefined;
  }
  private fromRules(failure: unknown): Refusal {
    return this.fromIdentity(failure) ?? this.fromReplay(failure) ?? this.fromSource(failure);
  }
  private fromIdentity(failure: unknown): Refusal {
    if (failure instanceof HandleTaken) {
      return ApiError.of(AccessProblem.HANDLE_TAKEN);
    }
    return failure instanceof IdentityRejected ? ApiError.of(failure.code) : undefined;
  }
  private fromReplay(failure: unknown): Refusal {
    return failure instanceof ReplayRejected ? ApiError.of(failure.code) : undefined;
  }
  private fromSource(failure: unknown): Refusal {
    if (failure instanceof DuplicateSource) {
      return ApiError.of(PublishProblem.PUBLISH_DUPLICATE);
    }
    return failure instanceof NoChange ? ApiError.of(PublishProblem.PUBLISH_NO_CHANGE) : undefined;
  }
  private fromBody(failure: unknown): Refusal {
    return failure instanceof PayloadTooLargeError
      ? ApiError.of(ShapeProblem.TOO_LARGE)
      : undefined;
  }
}
