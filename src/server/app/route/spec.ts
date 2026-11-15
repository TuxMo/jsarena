import type { HttpMethodName } from "../../../core/contracts/http-method";
import type { AccountId } from "../../../core/identity/account-id";
import type { BodyLimit } from "../../../core/limits/body-limit";
import type { Shape } from "../../../core/shape/shape";
import type { Platform } from "../../platform/platform";
import type { AccessPolicy } from "../access/policy";
export type Caller = AccountId | undefined;
export type RouteInput<Body, Query, Params, Principal = Caller> = {
  readonly body: Body;
  readonly query: Query;
  readonly params: Params;
  readonly principal: Principal;
};
export type RouteSpec<Body, Query, Params, Result, Principal = Caller> = {
  readonly method: HttpMethodName;
  readonly path: string;
  readonly access: AccessPolicy<Principal>;
  readonly ceiling?: BodyLimit;
  readonly body: Shape<Body>;
  readonly query: Shape<Query>;
  readonly params: Shape<Params>;
  readonly response: Shape<Result>;
  handle(input: RouteInput<Body, Query, Params, Principal>, platform: Platform): Promise<Result>;
};
export type RawInput = {
  readonly request: Request;
  readonly bodyText: string;
  readonly query: unknown;
  readonly params: unknown;
};
