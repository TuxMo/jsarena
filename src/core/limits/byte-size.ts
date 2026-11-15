export class ByteSize {
  private static readonly ENCODER = new TextEncoder();
  private static readonly BYTES_PER_KIBIBYTE = 1024;
  private constructor(private readonly count: number) {}
  static bytes(count: number): ByteSize {
    return new ByteSize(count);
  }
  static kibibytes(count: number): ByteSize {
    return new ByteSize(count * ByteSize.BYTES_PER_KIBIBYTE);
  }
  static mebibytes(count: number): ByteSize {
    return new ByteSize(count * ByteSize.BYTES_PER_KIBIBYTE * ByteSize.BYTES_PER_KIBIBYTE);
  }
  static ofText(text: string): ByteSize {
    return new ByteSize(ByteSize.ENCODER.encode(text).length);
  }
  isWithin(limit: ByteSize): boolean {
    return this.count <= limit.count;
  }
  bytes(): number {
    return this.count;
  }
  inKibibytes(): number {
    return this.count / ByteSize.BYTES_PER_KIBIBYTE;
  }
  inMebibytes(): number {
    return this.inKibibytes() / ByteSize.BYTES_PER_KIBIBYTE;
  }
}
