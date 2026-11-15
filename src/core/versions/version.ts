import type { LanguageId } from "../contracts/strategy";
import { Descending, Stamp } from "./stamp";
import { UploadStatus, type UploadStatusName } from "./upload-status";

export type VersionMetadata = Readonly<Record<string, unknown>>;

export type StrategyVersion = {
  readonly id: string;
  readonly language: LanguageId;
  readonly source: string;
  readonly metadata: VersionMetadata;
  readonly savedAt: number;
  readonly contentHash: string;
};

export class Version {
  readonly #record: StrategyVersion;

  constructor(record: StrategyVersion) {
    this.#record = record;
  }

  id(): string {
    return this.#record.id;
  }

  compareTo(other: Version): number {
    return this.#stamp().compareTo(other.#stamp()) || new Descending(this.id()).against(other.id());
  }

  uploadStatus(stored: Version | undefined): UploadStatusName {
    if (stored === undefined) {
      return UploadStatus.CREATED.name;
    }
    return this.#sameAs(stored) ? UploadStatus.UNCHANGED.name : UploadStatus.CONFLICT.name;
  }

  #sameAs(stored: Version): boolean {
    return this.#stamp().equals(stored.#stamp()) && this.#content() === stored.#content();
  }

  #stamp(): Stamp {
    return new Stamp(this.#record.savedAt, this.#record.contentHash);
  }

  #content(): string {
    const { language, source, metadata } = this.#record;
    return JSON.stringify([language, source, metadata]);
  }
}
