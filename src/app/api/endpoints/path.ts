export class ApiPath {
  private constructor(private readonly base: string) {}
  static of(base: string): ApiPath {
    return new ApiPath(base);
  }
  child(...segments: readonly string[]): string {
    return [this.base, ...segments.map(encodeURIComponent)].join("/");
  }
  page(cursor: string | undefined, ...segments: readonly string[]): string {
    const path = this.child(...segments);
    return cursor === undefined ? path : `${path}?cursor=${encodeURIComponent(cursor)}`;
  }
}
