import { AppRoute, RouteParameter } from "@src/app/routes/app-route";
import { describe, expect, it } from "vitest";

describe("AppRoute", () => {
  it("links to a lesson by its ID", () => {
    expect(AppRoute.LEARN.child("blind-hunter")).toBe("/learn/blind-hunter");
  });
  it("names the introductory lesson route", () => {
    expect(AppRoute.LEARN.intro()).toBe("/learn/js/wandering-skeleton");
  });
  it("links to a published bot by its encoded ID", () => {
    expect(AppRoute.GALLERY.encodedChild("a b")).toBe("/gallery/a%20b");
  });
  it("knows the path of each page", () => {
    expect(
      [
        AppRoute.HOME,
        AppRoute.LEARN,
        AppRoute.BATTLE,
        AppRoute.MONSTERS,
        AppRoute.GALLERY,
        AppRoute.LEADERBOARD,
        AppRoute.ANY,
      ].map((route) => route.path()),
    ).toEqual(["/", "/learn", "/battle", "/monsters", "/gallery", "/leaderboard", "*"]);
  });
  it("describes a route with a named parameter", () => {
    expect(AppRoute.LEARN.pattern(RouteParameter.LESSON_ID)).toBe("/learn/:lessonId");
  });
  it("names the parameters the pages read", () => {
    expect(
      [
        RouteParameter.DRAFT,
        RouteParameter.FROM,
        RouteParameter.ITEM_ID,
        RouteParameter.LESSON_ID,
      ].map((parameter) => parameter.name),
    ).toEqual(["draft", "from", "itemId", "lessonId"]);
  });
});
