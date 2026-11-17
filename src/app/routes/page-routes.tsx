import type { ReactElement } from "react";
import { Route } from "react-router";
import { NotFound } from "../shell/not-found";
import { AppRoute, RouteParameter } from "./app-route";
import { LazyView } from "./lazy-view";

export class PageRoute {
  constructor(
    private readonly path: string,
    private readonly page: ReactElement,
  ) {}
  element(): ReactElement {
    return <Route key={this.path} path={this.path} element={this.page} />;
  }
}

export class PageRoutes {
  static readonly ALL = new PageRoutes([
    new PageRoute(AppRoute.LEARN.path(), LazyView.TRACK_SELECTOR.element()),
    new PageRoute(AppRoute.LEARN.pattern(RouteParameter.TRACK_ID), LazyView.LESSONS.element()),
    new PageRoute(
      AppRoute.LEARN.learnLesson(
        RouteParameter.TRACK_ID.placeholder(),
        RouteParameter.LESSON_ID.placeholder(),
      ),
      LazyView.LESSON.element(),
    ),
    new PageRoute(AppRoute.BATTLE.path(), LazyView.BATTLE.element()),
    new PageRoute(AppRoute.MONSTERS.path(), LazyView.MONSTERS.element()),
    new PageRoute(AppRoute.GALLERY.path(), LazyView.GALLERY.element()),
    new PageRoute(AppRoute.GALLERY.pattern(RouteParameter.ITEM_ID), LazyView.BOT.element()),
    new PageRoute(AppRoute.LEADERBOARD.path(), LazyView.LEADERBOARD.element()),
    new PageRoute(AppRoute.ANY.path(), <NotFound />),
  ]);
  private constructor(private readonly routes: readonly PageRoute[]) {}
  elements(): ReactElement[] {
    return this.routes.map((route) => route.element());
  }
}
