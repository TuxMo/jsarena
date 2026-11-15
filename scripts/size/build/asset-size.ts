export class AssetSize {
  private readonly raw: number;
  private readonly gzip: number;
  constructor(raw: number, gzip: number) {
    this.raw = raw;
    this.gzip = gzip;
  }
  rawBytes(): number {
    return this.raw;
  }
  gzipBytes(): number {
    return this.gzip;
  }
}
