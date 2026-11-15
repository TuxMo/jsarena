import type { ApiFailure } from "./failure";
export class FailedRequest extends Error {
  constructor(readonly failure: ApiFailure) {
    super(failure.code);
  }
}
