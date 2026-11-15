import type { ApiFailure } from "../../api/failure";
import type { Refusal } from "../../api/outcome";
import { SyncFailure } from "./sync-failure";

export class SyncRefusal implements Refusal {
  refuse(failure: ApiFailure): SyncFailure {
    return new SyncFailure(failure);
  }
}
