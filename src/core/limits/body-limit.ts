import { ByteSize } from "./byte-size";
export class BodyLimit {
  static readonly SMALL = new BodyLimit(ByteSize.kibibytes(4));
  static readonly STRATEGY_UPLOAD = new BodyLimit(ByteSize.kibibytes(40));
  static readonly REPLAY_UPLOAD = new BodyLimit(ByteSize.mebibytes(1));
  private constructor(private readonly ceiling: ByteSize) {}
  static of(size: ByteSize): BodyLimit {
    return new BodyLimit(size);
  }
  size(): ByteSize {
    return this.ceiling;
  }
}
