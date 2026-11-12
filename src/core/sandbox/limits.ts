export type ExecutionLimits = {
  readonly sourceBytes: number;
  readonly memoryBytes: number;
  readonly stackBytes: number;
  readonly guestMilliseconds: number;
  readonly resultBytes: number;
  readonly logEntries: number;
  readonly logBytes: number;
  readonly diagnosticCharacters: number;
};

export const DEFAULT_LIMITS: ExecutionLimits = {
  sourceBytes: 32 * 1024,
  memoryBytes: 16 * 1024 * 1024,
  stackBytes: 256 * 1024,
  guestMilliseconds: 100,
  resultBytes: 4 * 1024,
  logEntries: 100,
  logBytes: 8 * 1024,
  diagnosticCharacters: 500,
};

export const BYTES_PER_KIBIBYTE = 1024;

export const BYTES_PER_MEBIBYTE = BYTES_PER_KIBIBYTE * BYTES_PER_KIBIBYTE;

export const LOG_TRUNCATION_MARKER = "[jsarena:logs-truncated]";

const encoder = new TextEncoder();

export function byteLength(text: string): number {
  return encoder.encode(text).length;
}

const CUT_MARKER = "…";

export function shortenDetail(detail: string, limits: ExecutionLimits): string {
  return detail.length <= limits.diagnosticCharacters
    ? detail
    : detail.slice(0, limits.diagnosticCharacters - CUT_MARKER.length) + CUT_MARKER;
}
