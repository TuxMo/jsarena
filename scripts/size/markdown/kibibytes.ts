export class Kibibytes {
  private static readonly BYTES = 1024;
  private readonly bytes: number;
  constructor(bytes: number) {
    this.bytes = bytes;
  }
  text(): string {
    return `${(this.bytes / Kibibytes.BYTES).toFixed(1)} KiB`;
  }
}
