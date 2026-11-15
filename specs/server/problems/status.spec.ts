import { HttpStatus } from "@src/server/problems/status";
import { describe, expect, it } from "vitest";

describe("HttpStatus", () => {
  it.each([
    [HttpStatus.BAD_REQUEST, 400],
    [HttpStatus.UNAUTHORIZED, 401],
    [HttpStatus.FORBIDDEN, 403],
    [HttpStatus.NOT_FOUND, 404],
    [HttpStatus.CONFLICT, 409],
    [HttpStatus.GONE, 410],
    [HttpStatus.PAYLOAD_TOO_LARGE, 413],
    [HttpStatus.UNPROCESSABLE, 422],
    [HttpStatus.TOO_MANY_REQUESTS, 429],
    [HttpStatus.INTERNAL, 500],
  ])("names the number %#", (status, number) => {
    expect(status.code()).toBe(number);
  });
});
