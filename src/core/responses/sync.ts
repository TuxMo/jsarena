import { ByteSize } from "../limits/byte-size";
import { PageSize } from "../paging/page-size";
import { ArrayShape, LiteralShape, NullableShape } from "../shape/collections";
import { ExactShape } from "../shape/exact";
import { IntegerShape, NumberBounds } from "../shape/numbers";
import { JsonObjectShape } from "../shape/records";
import { IdentifierShape, LanguageShape, PatternShape, StrategySourceShape } from "../shape/text";
import { DraftSchema } from "../storage/draft";
import { DraftKeyShape } from "../versions/draft-key";
import { DraftVersionLimit } from "../versions/draft-versions";
import { ProgressSchema } from "../versions/progress-entry";
import { ProgressKeyShape } from "../versions/progress-key";
import { UploadStatus } from "../versions/upload-status";

class SavedFields {
  private readonly contentHash = new PatternShape(/^[0-9a-f]{64}$/);
  private readonly savedAt = new IntegerShape(NumberBounds.NON_NEGATIVE_INTEGER);
  fields() {
    return { savedAt: this.savedAt, contentHash: this.contentHash };
  }
}
export class VersionFields {
  private readonly saved = new SavedFields();
  fields() {
    return {
      language: new LanguageShape(),
      source: new StrategySourceShape(),
      metadata: new JsonObjectShape(ByteSize.bytes(4096)),
      ...this.saved.fields(),
    };
  }
}
export class DraftFields {
  private readonly identifier = new IdentifierShape();
  fields() {
    const identifier = this.identifier;
    const forkSource = new ExactShape({
      itemId: identifier,
      revision: new IntegerShape(NumberBounds.POSITIVE_INTEGER),
    });
    return {
      schemaVersion: new LiteralShape<number>(DraftSchema.CURRENT.version()),
      versionIds: new ArrayShape(identifier, DraftVersionLimit.STANDARD.limit()),
      forkSource: new NullableShape(forkSource),
    };
  }
}
export class ProgressFields {
  private readonly saved = new SavedFields();
  fields() {
    return {
      schemaVersion: new LiteralShape<number>(ProgressSchema.CURRENT.version()),
      payload: new JsonObjectShape(ByteSize.bytes(2048)),
      ...this.saved.fields(),
    };
  }
}
export class VersionRecordShape {
  private readonly shape = new ExactShape({
    id: new IdentifierShape(),
    ...new VersionFields().fields(),
  });
  parse(candidate: unknown) {
    return this.shape.parse(candidate);
  }
}
export class UploadResponse {
  private readonly shape = new ExactShape({
    id: new IdentifierShape(),
    status: new LiteralShape(UploadStatus.CREATED.name, UploadStatus.UNCHANGED.name),
  });
  parse(candidate: unknown) {
    return this.shape.parse(candidate);
  }
}
export class DraftRecordShape {
  private readonly shape = new ExactShape({
    key: new DraftKeyShape(),
    ...new DraftFields().fields(),
  });
  parse(candidate: unknown) {
    return this.shape.parse(candidate);
  }
}
export class DraftPageResponse {
  private readonly shape = new ExactShape({
    drafts: new ArrayShape(new DraftRecordShape(), PageSize.STANDARD.limit()),
    nextCursor: new NullableShape(new DraftKeyShape()),
  });
  parse(candidate: unknown) {
    return this.shape.parse(candidate);
  }
}
export class ProgressRecordShape {
  private readonly shape = new ExactShape({
    key: new ProgressKeyShape(),
    ...new ProgressFields().fields(),
  });
  parse(candidate: unknown) {
    return this.shape.parse(candidate);
  }
}
export class ProgressPageResponse {
  private readonly shape = new ExactShape({
    progress: new ArrayShape(new ProgressRecordShape(), PageSize.STANDARD.limit()),
    nextCursor: new NullableShape(new ProgressKeyShape()),
  });
  parse(candidate: unknown) {
    return this.shape.parse(candidate);
  }
}
