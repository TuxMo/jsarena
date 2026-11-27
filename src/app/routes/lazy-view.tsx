import { type ComponentType, type LazyExoticComponent, lazy, type ReactElement } from "react";

export class LazyView {
  static readonly TRACK_SELECTOR = new LazyView(() =>
    import("../../features/learn/track-selector").then((m) => ({ default: m.TrackSelector })),
  );
  static readonly LESSONS = new LazyView(() =>
    import("../../features/learn/entry/list").then((m) => ({ default: m.LessonListEntry })),
  );
  static readonly LESSON = new LazyView(() => import("../../features/learn/entry/lesson"));
  static readonly BATTLE = new LazyView(() => import("../../features/battle/entry/page"));
  static readonly MONSTERS = new LazyView(() =>
    import("../../features/gallery/monster-gallery").then((module) => ({
      default: module.MonsterGallery,
    })),
  );
  static readonly GALLERY = new LazyView(() =>
    import("../pages/gallery-route").then((module) => ({ default: module.GalleryRoute })),
  );
  static readonly BOT = new LazyView(() =>
    import("../pages/bot-route").then((module) => ({ default: module.BotRoute })),
  );
  static readonly LEADERBOARD = new LazyView(() =>
    import("../pages/leaderboard-route").then((module) => ({ default: module.LeaderboardRoute })),
  );
  static readonly NOT_FOUND = new LazyView(() =>
    import("../shell/not-found").then((module) => ({ default: module.NotFound })),
  );
  static readonly SIGNED_IN_CONTROLS = new LazyView(() =>
    import("../account/signed-in-controls").then((module) => ({
      default: module.SignedInControls,
    })),
  );
  static readonly SYNC_PANEL = new LazyView(() =>
    import("../sync/panel/sync-panel").then((module) => ({ default: module.SyncPanel })),
  );
  private readonly page: LazyExoticComponent<ComponentType>;
  constructor(load: () => Promise<{ default: ComponentType }>) {
    this.page = lazy(load);
  }
  element(): ReactElement {
    const Page = this.page;
    return <Page />;
  }
}
