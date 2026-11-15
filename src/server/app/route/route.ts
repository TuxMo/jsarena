import type { Context, Hono, HonoRequest } from "hono";
import { Platform } from "../../platform/platform";
import { SameOrigin } from "../../security/same-origin";
import type { AppBindings, Endpoint } from "../endpoints";
import { ResponseRejection, ShapeGate } from "./gate";
import { RouteInputs } from "./inputs";
import { QueryString } from "./query-string";
import type { Caller, RawInput, RouteSpec } from "./spec";
export class Route<Body, Query, Params, Result, Principal = Caller> implements Endpoint {
  private readonly inputs: RouteInputs<Body, Query, Params, Principal>;
  constructor(private readonly spec: RouteSpec<Body, Query, Params, Result, Principal>) {
    this.inputs = new RouteInputs(spec);
  }
  mountOn(app: Hono<AppBindings>): void {
    const { method, path } = this.spec;
    app.on(method, path, async (context) => context.json(await this.serve(context)));
  }
  async serve(context: Context<AppBindings>): Promise<Result> {
    const { req, env } = context;
    this.inputs.assertDeclared(req.raw);
    new SameOrigin(req.raw).assertPasses();
    return this.run(await this.rawInput(req), Platform.over(env));
  }
  private async rawInput(req: HonoRequest): Promise<RawInput> {
    const bodyText = await this.inputs.readBody(req.raw);
    const query = new QueryString(req.url).record();
    return { request: req.raw, bodyText, query, params: req.param() };
  }
  private async run(raw: RawInput, platform: Platform): Promise<Result> {
    const input = this.inputs.parse(raw, await this.principal(raw, platform));
    const result = await this.spec.handle(input, platform);
    return new ShapeGate(this.spec.response, new ResponseRejection()).accept(result);
  }
  private principal(raw: RawInput, platform: Platform): Promise<Principal> {
    const { access } = this.spec;
    return access.principalFor(raw.request, platform.environment());
  }
}
