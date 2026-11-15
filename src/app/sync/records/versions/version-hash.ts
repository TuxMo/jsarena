import { Digest } from "../../../../core/publish/digest";
import type { VersionMetadata } from "../../../../core/versions/version";

export class VersionHash {
  static readonly SHA256 = new VersionHash(Digest.SHA256);

  private constructor(private readonly digest: Digest) {}

  contentHash(language: string, source: string, metadata: VersionMetadata): Promise<string> {
    return this.digest.hex(JSON.stringify([language, source, metadata]));
  }

  versionId(contentHash: string, savedAt: number): Promise<string> {
    return this.digest.hex(JSON.stringify([contentHash, savedAt]));
  }
}
