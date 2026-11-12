import type { AppearanceIdentity } from "../contracts/appearance";
import type { LanguageId, Strategy } from "../contracts/strategy";
import { byteLength, DEFAULT_LIMITS } from "../sandbox/limits";

const MAX_SEED = 2 ** 32 - 1;
const LANGUAGE_NAME = /^[a-z][a-z0-9-]{0,31}$/;

export function isRecord(value: unknown): value is Readonly<Record<string, unknown>> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function hasExactKeys(
  value: Readonly<Record<string, unknown>>,
  keys: readonly string[],
): boolean {
  const present = Object.keys(value);
  return present.length === keys.length && present.every((key) => keys.includes(key));
}

export function isAppearanceIdentity(value: unknown): value is AppearanceIdentity {
  if (!isRecord(value) || !hasExactKeys(value, ["seed", "generatorVersion"])) {
    return false;
  }
  const { seed, generatorVersion } = value;
  return (
    isIntegerBetween(seed, 0, MAX_SEED) &&
    isIntegerBetween(generatorVersion, 1, Number.MAX_SAFE_INTEGER)
  );
}

export function isStrategySource(value: unknown): value is string {
  return typeof value === "string" && byteLength(value) <= DEFAULT_LIMITS.sourceBytes;
}

export function isStrategy(value: unknown): value is Strategy {
  if (!isRecord(value) || !hasExactKeys(value, ["language", "source"])) {
    return false;
  }
  return isLanguageId(value.language) && isStrategySource(value.source);
}

export function isLanguageId(value: unknown): value is LanguageId {
  return typeof value === "string" && LANGUAGE_NAME.test(value);
}

function isIntegerBetween(value: unknown, minimum: number, maximum: number): boolean {
  return Number.isInteger(value) && (value as number) >= minimum && (value as number) <= maximum;
}
