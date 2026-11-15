import type { DraftState } from "../../../core/versions/draft";
import type { DraftRecord } from "../../api/endpoints/sync";

export class RecordedDraft {
  constructor(private readonly record: DraftRecord) {}

  state(): DraftState {
    return { ...this.record, forkSource: undefined };
  }
}
