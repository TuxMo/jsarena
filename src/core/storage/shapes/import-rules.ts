import { ReleaseVersions } from "../../contracts/versions";
import { LiteralShape } from "../../shape/collections";
import { ExactShape } from "../../shape/exact";
import { AnythingShape, RecordShape } from "../../shape/records";
import { Accepted, type ParseResult, Rejected } from "../../shape/result";
import type { Shape } from "../../shape/shape";
import { LanguageShape, StrategySourceShape } from "../../shape/text";
import { ImportProblem } from "../import-problem";
import { AppearanceIdentityShape, StrategyShape } from "./strategy";
export class StrategyFileFormat {
  static readonly CURRENT = new StrategyFileFormat("jsarena-strategy", 2);
  private constructor(
    private readonly format: string,
    private readonly schemaVersion: number,
  ) {}
  header(): { format: string; schemaVersion: number; apiVersion: number } {
    const apiVersion = ReleaseVersions.CURRENT.playerApi();
    return { format: this.format, schemaVersion: this.schemaVersion, apiVersion };
  }
}
class FileFieldShape implements Shape<unknown> {
  constructor(
    private readonly key: string,
    private readonly field: Shape<unknown>,
  ) {}
  parse(candidate: unknown): ParseResult<unknown> {
    const record = new RecordShape().parse(candidate);
    return record.isAccepted() ? this.field.parse(record.value()[this.key]) : Rejected.INVALID;
  }
}
class NameShape implements Shape<string> {
  private static readonly MAXIMUM_LENGTH = 60;
  private static readonly CONTROL_CHARACTERS = /\p{Cc}/u;
  parse(candidate: unknown): ParseResult<string> {
    const trimmed = typeof candidate === "string" ? candidate.trim() : "";
    const valid = trimmed.length > 0 && trimmed.length <= NameShape.MAXIMUM_LENGTH;
    return valid && !NameShape.CONTROL_CHARACTERS.test(trimmed)
      ? new Accepted(trimmed)
      : Rejected.INVALID;
  }
}
class FileRule {
  constructor(
    private readonly shape: Shape<unknown>,
    private readonly problem: ImportProblem,
  ) {}
  isBrokenBy(file: unknown): boolean {
    const result = this.shape.parse(file);
    return !result.isAccepted();
  }
  reason(): ImportProblem {
    return this.problem;
  }
}
export class ImportRules {
  constructor(private readonly languages: readonly string[]) {}
  firstBroken(file: unknown): ImportProblem | undefined {
    const broken = this.rules().find((rule) => rule.isBrokenBy(file));
    return broken?.reason();
  }
  private rules(): FileRule[] {
    return [...this.envelope(), ...this.contents()];
  }
  private envelope(): FileRule[] {
    const header = StrategyFileFormat.CURRENT.header();
    const { NOT_A_STRATEGY, UNSUPPORTED_VERSION } = ImportProblem;
    return [
      this.field("format", new LiteralShape(header.format), NOT_A_STRATEGY),
      this.field("schemaVersion", new LiteralShape(header.schemaVersion), UNSUPPORTED_VERSION),
      this.field("apiVersion", new LiteralShape(header.apiVersion), UNSUPPORTED_VERSION),
      new FileRule(this.exactKeys(), NOT_A_STRATEGY),
    ];
  }
  private contents(): FileRule[] {
    const { INVALID_NAME, INVALID_SOURCE, INVALID_LANGUAGE } = ImportProblem;
    return [
      this.field("name", new NameShape(), INVALID_NAME),
      this.inStrategy("source", new StrategySourceShape(), INVALID_SOURCE),
      this.inStrategy("language", new LanguageShape(), INVALID_LANGUAGE),
      this.field("strategy", new StrategyShape(), INVALID_SOURCE),
      this.inStrategy(
        "language",
        new LiteralShape(...this.languages),
        ImportProblem.UNSUPPORTED_LANGUAGE,
      ),
      this.field("appearance", new AppearanceIdentityShape(), ImportProblem.INVALID_APPEARANCE),
    ];
  }
  private exactKeys(): Shape<unknown> {
    const keys = Object.keys(StrategyFileFormat.CURRENT.header());
    const named = [...keys, "name", "strategy", "appearance"];
    return new ExactShape(Object.fromEntries(named.map((key) => [key, new AnythingShape()])));
  }
  private field(key: string, shape: Shape<unknown>, problem: ImportProblem): FileRule {
    return new FileRule(new FileFieldShape(key, shape), problem);
  }
  private inStrategy(key: string, shape: Shape<unknown>, problem: ImportProblem): FileRule {
    return this.field("strategy", new FileFieldShape(key, shape), problem);
  }
}
