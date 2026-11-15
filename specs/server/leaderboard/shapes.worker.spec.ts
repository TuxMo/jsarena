import { LeaderboardQueryShape } from "@src/server/leaderboard/shapes";
import { describe, expect, it } from "vitest";

const leaderboardQuery = new LeaderboardQueryShape();

describe("leaderboard query shape", () => {
  it("accepts no parameters as the first page", () => {
    expect(leaderboardQuery.parse({}).value()).toEqual({ after: undefined });
  });

  it("accepts a cursor and decodes its position", () => {
    expect(leaderboardQuery.parse({ cursor: "1200:5:a" }).value()).toEqual({
      after: { rating: 1200, firstPublishedAt: 5, itemId: "a" },
    });
  });

  it.each([null, "text", 5, [], { cursor: 5 }, { cursor: "bad" }, { cursor: "1:1:a", extra: "x" }])(
    "rejects %j",
    (candidate) => {
      expect(leaderboardQuery.parse(candidate).code().name).toBe("shape.invalid");
    },
  );
});
