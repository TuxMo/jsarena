import { BodyLimit } from "../../../core/limits/body-limit";
import { BodyCeiling } from "../../security/body-ceiling";
import { BodyText } from "./body-text";
import { InputRejection, ShapeGate } from "./gate";
import type { RawInput, RouteInput, RouteSpec } from "./spec";
export class RouteInputs<Body, Query, Params, Principal> {
  private readonly ceiling: BodyCeiling;
  constructor(private readonly spec: RouteSpec<Body, Query, Params, unknown, Principal>) {
    this.ceiling = new BodyCeiling((spec.ceiling ?? BodyLimit.SMALL).size());
  }
  assertDeclared(request: Request): void {
    this.ceiling.assertDeclared(request);
  }
  readBody(request: Request): Promise<string> {
    return this.ceiling.read(request);
  }
  parse(raw: RawInput, principal: Principal): RouteInput<Body, Query, Params, Principal> {
    const rejection = new InputRejection();
    const { body, query, params } = this.spec;
    return {
      body: new ShapeGate(body, rejection).accept(new BodyText(raw.bodyText).json()),
      query: new ShapeGate(query, rejection).accept(raw.query),
      params: new ShapeGate(params, rejection).accept(raw.params),
      principal,
    };
  }
}
