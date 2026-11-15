export class HttpStatus {
  static readonly BAD_REQUEST = new HttpStatus(400);
  static readonly UNAUTHORIZED = new HttpStatus(401);
  static readonly FORBIDDEN = new HttpStatus(403);
  static readonly NOT_FOUND = new HttpStatus(404);
  static readonly CONFLICT = new HttpStatus(409);
  static readonly GONE = new HttpStatus(410);
  static readonly PAYLOAD_TOO_LARGE = new HttpStatus(413);
  static readonly UNPROCESSABLE = new HttpStatus(422);
  static readonly TOO_MANY_REQUESTS = new HttpStatus(429);
  static readonly INTERNAL = new HttpStatus(500);
  private constructor(private readonly number: number) {}
  code(): number {
    return this.number;
  }
}
