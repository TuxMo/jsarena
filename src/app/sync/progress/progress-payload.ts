import { Digest } from "../../../core/publish/digest";
import { ArrayShape } from "../../../core/shape/collections";
import { ExactShape } from "../../../core/shape/exact";
import { LanguageShape } from "../../../core/shape/text";
import { ProgressSchema } from "../../../core/versions/progress-entry";
import type { ProgressBody } from "../../api/endpoints/sync";
import { LanguageSet } from "./language-set";

export class ProgressPayload {
  private static readonly MAX_LANGUAGES = 16;
  private readonly shape = new ExactShape({
    languages: new ArrayShape(new LanguageShape(), ProgressPayload.MAX_LANGUAGES),
  });

  async body(key: string, languages: LanguageSet, savedAt: number): Promise<ProgressBody> {
    const listed = languages.sorted();
    const contentHash = await Digest.SHA256.hex(JSON.stringify([key, listed]));
    const payload = { languages: listed };
    return { schemaVersion: ProgressSchema.CURRENT.version(), payload, savedAt, contentHash };
  }

  languagesIn(payload: unknown): LanguageSet | undefined {
    const parsed = this.shape.parse(payload);
    if (!parsed.isAccepted()) {
      return undefined;
    }
    const { languages } = parsed.value();
    return new LanguageSet(languages);
  }
}
