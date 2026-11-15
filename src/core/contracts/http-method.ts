export class HttpMethod<Name extends string = string> {
  static readonly GET = new HttpMethod("GET");
  static readonly POST = new HttpMethod("POST");
  static readonly PUT = new HttpMethod("PUT");
  static readonly PATCH = new HttpMethod("PATCH");
  static readonly DELETE = new HttpMethod("DELETE");

  private constructor(readonly name: Name) {}

  equals(other: HttpMethod): boolean {
    return this.name === other.name;
  }
}

export type HttpMethodName =
  | typeof HttpMethod.GET.name
  | typeof HttpMethod.POST.name
  | typeof HttpMethod.PUT.name
  | typeof HttpMethod.PATCH.name
  | typeof HttpMethod.DELETE.name;
