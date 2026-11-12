import { type ExecutionLimits, LOG_TRUNCATION_MARKER } from "@src/core/sandbox/limits";
import { LogBook } from "@src/core/sandbox/log-book";
import { describe, expect, it } from "vitest";

const LIMITS: ExecutionLimits = {
  sourceBytes: 1024,
  memoryBytes: 1024,
  stackBytes: 1024,
  guestMilliseconds: 10,
  resultBytes: 64,
  logEntries: 2,
  logBytes: 10,
  diagnosticCharacters: 60,
};

function bookWith(lines: readonly string[]): LogBook {
  const book = new LogBook(LIMITS);
  for (const line of lines) {
    book.record(line);
  }
  return book;
}

describe("LogBook", () => {
  it("keeps lines in the order they were written", () => {
    expect(bookWith(["first", "next"]).entries()).toEqual(["first", "next"]);
  });

  it("replaces lines beyond the entry limit with one truncation marker", () => {
    expect(bookWith(["a", "b", "c", "d"]).entries()).toEqual(["a", "b", LOG_TRUNCATION_MARKER]);
  });

  it("truncates when a line would exceed the byte budget", () => {
    expect(bookWith(["12345678901"]).entries()).toEqual([LOG_TRUNCATION_MARKER]);
  });

  it("measures the byte budget in UTF-8 bytes, not characters", () => {
    expect(bookWith(["ghost👻"]).entries()).toEqual(["ghost👻"]);
    expect(bookWith(["ghosts👻👻"]).entries()).toEqual([LOG_TRUNCATION_MARKER]);
  });

  it("drops everything after truncation, even lines that would fit", () => {
    expect(bookWith(["12345678901", "ok"]).entries()).toEqual([LOG_TRUNCATION_MARKER]);
  });

  it("returns a copy that callers cannot use to alter the record", () => {
    const book = bookWith(["kept"]);
    (book.entries() as string[]).push("forged");
    expect(book.entries()).toEqual(["kept"]);
  });
});
