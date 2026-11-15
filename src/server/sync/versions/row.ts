import type { StrategyVersion } from "../../../core/versions/version";

export type VersionData = {
  readonly id: string;
  readonly language: string;
  readonly source: string;
  readonly metadataJson: string;
  readonly contentHash: string;
  readonly savedAt: number;
};

export class VersionRow {
  constructor(private readonly data: VersionData) {}

  static from(version: StrategyVersion): VersionRow {
    const { metadata, ...rest } = version;
    return new VersionRow({ ...rest, metadataJson: JSON.stringify(metadata) });
  }

  stored(): StrategyVersion {
    const { metadataJson, ...rest } = this.data;
    return { ...rest, metadata: JSON.parse(metadataJson) };
  }

  values(): unknown[] {
    const { id, language, source, metadataJson, contentHash, savedAt } = this.data;
    return [id, language, source, metadataJson, contentHash, savedAt];
  }
}
