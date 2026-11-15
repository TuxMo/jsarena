export interface TextDigest {
  hex(text: string): Promise<string>;
}

export class Digest implements TextDigest {
  static readonly SHA256 = new Digest("SHA-256");
  private static readonly ENCODER = new TextEncoder();
  private static readonly HEX_RADIX = 16;
  private static readonly HEX_WIDTH = 2;

  private constructor(private readonly algorithm: string) {}

  async hex(text: string): Promise<string> {
    const bytes = await crypto.subtle.digest(this.algorithm, Digest.ENCODER.encode(text));
    const pairs = [...new Uint8Array(bytes)].map((byte) => this.pair(byte));
    return pairs.join("");
  }

  private pair(byte: number): string {
    const digits = byte.toString(Digest.HEX_RADIX);
    return digits.padStart(Digest.HEX_WIDTH, "0");
  }
}
