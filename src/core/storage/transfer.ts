import type { AppearanceIdentity } from "../contracts/appearance";
import type { LanguageId, Strategy } from "../contracts/strategy";
import { PLAYER_API_VERSION } from "../contracts/versions";
import {
  hasExactKeys,
  isAppearanceIdentity,
  isLanguageId,
  isRecord,
  isStrategy,
  isStrategySource,
} from "./validation";

const FORMAT = "jsarena-strategy";
const SCHEMA_VERSION = 2;
export const STRATEGY_FILE_MAX_BYTES = 64 * 1024;
const MAX_FILE_LENGTH = STRATEGY_FILE_MAX_BYTES;
const MAX_NAME_LENGTH = 60;
const FILE_KEYS = ["format", "schemaVersion", "apiVersion", "name", "strategy", "appearance"];
const CONTROL_CHARACTERS = /\p{Cc}/u;

export type PortableStrategy = {
  readonly name: string;
  readonly strategy: Strategy;
  readonly appearance: AppearanceIdentity;
};

export const IMPORT_PROBLEMS = {
  tooLarge: "too-large",
  notJson: "not-json",
  notAStrategy: "not-a-strategy",
  unsupportedVersion: "unsupported-version",
  unsupportedLanguage: "unsupported-language",
  invalidName: "invalid-name",
  invalidSource: "invalid-source",
  invalidLanguage: "invalid-language",
  invalidAppearance: "invalid-appearance",
  unreadable: "unreadable",
} as const;

export type ImportProblem = (typeof IMPORT_PROBLEMS)[keyof typeof IMPORT_PROBLEMS];

export type ImportResult =
  | { readonly ok: true; readonly portable: PortableStrategy }
  | { readonly ok: false; readonly problem: ImportProblem };

export function exportStrategy(portable: PortableStrategy): string {
  const file = {
    format: FORMAT,
    schemaVersion: SCHEMA_VERSION,
    apiVersion: PLAYER_API_VERSION,
    ...portable,
  };
  return JSON.stringify(file, null, 2);
}

export function importStrategy(
  text: string,
  supportedLanguages: readonly LanguageId[],
): ImportResult {
  if (text.length > MAX_FILE_LENGTH) {
    return rejected(IMPORT_PROBLEMS.tooLarge);
  }
  const parsed = parse(text);
  return parsed.ok ? readFile(parsed.value, supportedLanguages) : rejected(IMPORT_PROBLEMS.notJson);
}

type Fields = Readonly<Record<string, unknown>>;

type FileRule = {
  readonly holds: (file: Fields, supportedLanguages: readonly LanguageId[]) => boolean;
  readonly problem: ImportProblem;
};

const FILE_RULES: readonly FileRule[] = [
  { holds: (file) => file.format === FORMAT, problem: IMPORT_PROBLEMS.notAStrategy },
  { holds: isCurrentVersion, problem: IMPORT_PROBLEMS.unsupportedVersion },
  { holds: (file) => hasExactKeys(file, FILE_KEYS), problem: IMPORT_PROBLEMS.notAStrategy },
  { holds: (file) => isName(file.name), problem: IMPORT_PROBLEMS.invalidName },
  {
    holds: (file) => isStrategySource(strategyField(file, "source")),
    problem: IMPORT_PROBLEMS.invalidSource,
  },
  {
    holds: (file) => isLanguageId(strategyField(file, "language")),
    problem: IMPORT_PROBLEMS.invalidLanguage,
  },
  { holds: (file) => isStrategy(file.strategy), problem: IMPORT_PROBLEMS.invalidSource },
  {
    holds: (file, supported) => supported.includes(strategyField(file, "language") as LanguageId),
    problem: IMPORT_PROBLEMS.unsupportedLanguage,
  },
  {
    holds: (file) => isAppearanceIdentity(file.appearance),
    problem: IMPORT_PROBLEMS.invalidAppearance,
  },
];

function readFile(value: unknown, supportedLanguages: readonly LanguageId[]): ImportResult {
  if (!isRecord(value)) {
    return rejected(IMPORT_PROBLEMS.notAStrategy);
  }
  const broken = FILE_RULES.find((rule) => !rule.holds(value, supportedLanguages));
  return broken === undefined
    ? { ok: true, portable: portableFrom(value) }
    : rejected(broken.problem);
}

function portableFrom(file: Fields): PortableStrategy {
  return {
    name: String(file.name).trim(),
    strategy: file.strategy as Strategy,
    appearance: file.appearance as AppearanceIdentity,
  };
}

function isCurrentVersion(file: Fields): boolean {
  return file.schemaVersion === SCHEMA_VERSION && file.apiVersion === PLAYER_API_VERSION;
}

function strategyField(file: Fields, key: string): unknown {
  return isRecord(file.strategy) ? file.strategy[key] : undefined;
}

function isName(value: unknown): boolean {
  if (typeof value !== "string") {
    return false;
  }
  const trimmed = value.trim();
  return (
    trimmed.length > 0 && trimmed.length <= MAX_NAME_LENGTH && !CONTROL_CHARACTERS.test(trimmed)
  );
}

function parse(
  text: string,
): { readonly ok: true; readonly value: unknown } | { readonly ok: false } {
  try {
    return { ok: true, value: JSON.parse(text) };
  } catch {
    return { ok: false };
  }
}

function rejected(problem: ImportProblem): ImportResult {
  return { ok: false, problem };
}
