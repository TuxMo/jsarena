import type { JsonObject } from "../../../core/shape/records";
import type { ProgressRecord } from "../../../core/versions/progress-entry";

export type StoredProgress = ProgressRecord & {
  readonly schemaVersion: number;
  readonly payload: JsonObject;
};

export type ProgressData = {
  readonly key: string;
  readonly schemaVersion: number;
  readonly payloadJson: string;
  readonly savedAt: number;
  readonly contentHash: string;
};

export class ProgressRow {
  constructor(private readonly data: ProgressData) {}

  static from(entry: StoredProgress): ProgressRow {
    const { payload, ...rest } = entry;
    return new ProgressRow({ ...rest, payloadJson: JSON.stringify(payload) });
  }

  stored(): StoredProgress {
    const { payloadJson, ...rest } = this.data;
    return { ...rest, payload: JSON.parse(payloadJson) };
  }

  values(): unknown[] {
    const { key, schemaVersion, payloadJson, savedAt, contentHash } = this.data;
    return [key, schemaVersion, payloadJson, savedAt, contentHash];
  }
}
