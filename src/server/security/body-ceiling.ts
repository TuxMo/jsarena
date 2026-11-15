import { ByteSize } from "../../core/limits/byte-size";
import { HeaderName } from "./header-name";
export class PayloadTooLargeError extends Error {}
export class BodyCeiling {
  constructor(private readonly limit: ByteSize) {}
  assertDeclared(request: Request): void {
    this.assertWithin(Number(HeaderName.CONTENT_LENGTH.in(request.headers)));
  }
  async read(request: Request): Promise<string> {
    this.assertDeclared(request);
    if (request.body === null) {
      return "";
    }
    return this.decode(await this.collect(request.body));
  }
  private decode(chunks: Uint8Array[]): string {
    const decoder = new TextDecoder();
    const text = chunks.map((chunk) => decoder.decode(chunk, { stream: true }));
    return text.join("") + decoder.decode();
  }
  private async collect(stream: ReadableStream<Uint8Array>): Promise<Uint8Array[]> {
    const chunks: Uint8Array[] = [];
    for await (const chunk of this.bounded(stream)) {
      chunks.push(chunk);
    }
    return chunks;
  }
  private async *bounded(stream: ReadableStream<Uint8Array>): AsyncGenerator<Uint8Array> {
    let total = 0;
    for await (const chunk of stream) {
      total += chunk.byteLength;
      this.assertWithin(total);
      yield chunk;
    }
  }
  private assertWithin(bytes: number): void {
    if (!ByteSize.bytes(bytes).isWithin(this.limit)) {
      throw new PayloadTooLargeError();
    }
  }
}
