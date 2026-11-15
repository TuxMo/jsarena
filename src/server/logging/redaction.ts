export class Redaction {
  private static readonly PLACEHOLDER = "[Redacted]";
  private static readonly SENSITIVE_FIELD_NAME =
    /cookie|authorization|token|secret|source|subject/i;
  constructor(private readonly placeholder: string = Redaction.PLACEHOLDER) {}
  mark(): string {
    return this.placeholder;
  }
  redact(value: unknown): unknown {
    if (Array.isArray(value)) {
      return value.map((item) => this.redact(item));
    }
    if (value === null || typeof value !== "object") {
      return value;
    }
    return Object.fromEntries(Object.entries(value).map((field) => this.redactField(field)));
  }
  private redactField([fieldName, value]: [string, unknown]): [string, unknown] {
    const isSensitive = Redaction.SENSITIVE_FIELD_NAME.test(fieldName);
    return [fieldName, isSensitive ? this.placeholder : this.redact(value)];
  }
}
