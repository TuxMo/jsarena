import { RecordShape } from "../../../core/shape/records";

export class IdToken {
  private static readonly SEGMENT_COUNT = 3;
  private static readonly PAYLOAD_INDEX = 1;

  constructor(private readonly text: string | undefined) {}

  subject(clientId: string): string | null {
    try {
      return this.subjectOf(this.claims(), clientId);
    } catch {
      return null;
    }
  }

  private claims(): unknown {
    const segments = (this.text ?? "").split(".");
    const payload = segments[IdToken.PAYLOAD_INDEX] ?? "";
    return segments.length === IdToken.SEGMENT_COUNT ? this.decode(payload) : null;
  }

  private decode(segment: string): unknown {
    const standard = segment.replaceAll("-", "+");
    const base64 = standard.replaceAll("_", "/");
    return JSON.parse(atob(base64));
  }

  private subjectOf(claims: unknown, clientId: string): string | null {
    const parsed = new RecordShape().parse(claims);
    const record = parsed.isAccepted() ? parsed.value() : {};
    const { aud, sub } = record;
    return aud === clientId && typeof sub === "string" && sub !== "" ? sub : null;
  }
}
