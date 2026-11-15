import { ByteSize } from "../../../core/limits/byte-size";
import { LiteralShape, NullableShape, OneOfShape } from "../../../core/shape/collections";
import { ExactShape } from "../../../core/shape/exact";
import type { ParseResult } from "../../../core/shape/result";
import type { Shape } from "../../../core/shape/shape";
import { ReferenceShape, StringShape } from "../../../core/shape/text";
export type SignInStarted = { readonly url: string; readonly redirect?: true };
export type SignOutDone = { readonly success: true };
export type CurrentSession = {
  readonly user: { readonly id: string };
  readonly session: { readonly expiresAt: string };
} | null;
export class SignInStartedShape implements Shape<SignInStarted> {
  private readonly url = new StringShape(ByteSize.bytes(4096));
  private readonly inner = new OneOfShape(
    new ExactShape({ url: this.url, redirect: new LiteralShape(true) }),
    new ExactShape({ url: this.url }),
  );
  parse(candidate: unknown): ParseResult<SignInStarted> {
    return this.inner.parse(candidate);
  }
}
export class SignOutShape implements Shape<SignOutDone> {
  private readonly inner = new ExactShape({ success: new LiteralShape(true) });
  parse(candidate: unknown): ParseResult<SignOutDone> {
    return this.inner.parse(candidate);
  }
}
export class CurrentSessionShape implements Shape<CurrentSession> {
  private readonly expiry = new StringShape(ByteSize.bytes(64));
  private readonly inner = new NullableShape(
    new ExactShape({
      user: new ExactShape({ id: new ReferenceShape() }),
      session: new ExactShape({ expiresAt: this.expiry }),
    }),
  );
  parse(candidate: unknown): ParseResult<CurrentSession> {
    return this.inner.parse(candidate);
  }
}
