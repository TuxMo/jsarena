import type { Allowlist } from "../allowlist/allowlist.ts";
import { Violations } from "../report/violations.ts";
import type { ParsedFile } from "../syntax/parsed-file.ts";
import { StatelessClass } from "./class/stateless-class.ts";
import { StaticHelper } from "./class/static-helper.ts";
import { StaticOnlyClass } from "./class/static-only-class.ts";
import { CommentBan } from "./comment-ban.ts";
import { ElseKeyword } from "./else-keyword.ts";
import { HookBinding } from "./hook/hook-binding.ts";
import { Bound } from "./limit/bound.ts";
import { Limit } from "./limit/limit.ts";
import { ClassLengthMeasure } from "./measures/class-length-measure.ts";
import { FieldMeasure } from "./measures/field-measure.ts";
import { ParameterMeasure } from "./measures/parameter-measure.ts";
import { StatementMeasure } from "./measures/statement-measure.ts";
import { FreeFunction } from "./module/free-function.ts";
import { ModuleStatement } from "./module/module-statement.ts";
import { NamespaceBan } from "./module/namespace-ban.ts";
import { RawConstant } from "./module/raw-constant.ts";
import { SpecLocation } from "./module/spec-location.ts";
import { NestedControl } from "./nested-control.ts";
import { ProductionOnly } from "./production-only.ts";
import type { Rule } from "./rule.ts";
import { FunctionMap } from "./smell/function-map.ts";
import { LookupMap } from "./smell/lookup-map.ts";
import { MessageChain } from "./smell/message-chain.ts";
import { NestedTernary } from "./smell/nested-ternary.ts";
export class Rules {
  private readonly list: readonly Rule[];
  constructor(list: readonly Rule[]) {
    this.list = list;
  }
  static standard(allowlist: Allowlist): Rules {
    return new Rules([
      new ElseKeyword(),
      new CommentBan(),
      new NestedControl(),
      new NestedTernary(),
      new Limit(new StatementMeasure(), new Bound("statement-count", 5)),
      new Limit(new ParameterMeasure(), new Bound("parameter-count", 3)),
      new Limit(new ClassLengthMeasure(), new Bound("class-length", 50)),
      new Limit(new FieldMeasure(), new Bound("field-count", 2)),
      new SpecLocation(),
      new ProductionOnly(new FreeFunction(allowlist)),
      new ProductionOnly(new RawConstant(allowlist)),
      new ProductionOnly(new HookBinding(allowlist)),
      new ProductionOnly(new ModuleStatement(allowlist)),
      new ProductionOnly(new NamespaceBan()),
      new ProductionOnly(new StaticOnlyClass()),
      new ProductionOnly(new StatelessClass()),
      new ProductionOnly(new StaticHelper()),
      new ProductionOnly(new FunctionMap()),
      new ProductionOnly(new LookupMap()),
      new ProductionOnly(new MessageChain()),
    ]);
  }
  with(rule: Rule): Rules {
    return new Rules([...this.list, rule]);
  }
  check(file: ParsedFile): Violations {
    return Violations.merge(this.list.map((rule) => rule.check(file)));
  }
}
