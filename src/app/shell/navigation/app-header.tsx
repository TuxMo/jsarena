import { Link, NavLink } from "react-router";
import EN from "../../../core/ui/locale/frame.en.json";
import { AccountControls } from "../../account/account-controls";
import { AppRoute } from "../../routes/app-route";
import { MediaQuery } from "../media/media-query";
import { useMediaQuery } from "../media/use-media-query";
import { MotionPicker } from "../motion-picker";
import { OnlineNavigation } from "./online-navigation";

export function AppHeader() {
  const narrow = useMediaQuery(MediaQuery.NARROW);
  return (
    <header className="app-header">
      <Link to={AppRoute.HOME.path()} className="brand">
        {EN.app.brand}
      </Link>
      {narrow ? <MobileHeaderControls /> : <DesktopHeaderControls />}
    </header>
  );
}

export function HeaderNavigation() {
  const { MODE: mode, VITE_ONLINE_NAVIGATION: setting } = import.meta.env;
  const online = OnlineNavigation.from(mode, setting);
  return (
    <nav aria-label={EN.app.navigation}>
      <NavLink to={AppRoute.LEARN.path()}>{EN.app.learn}</NavLink>
      <NavLink to={AppRoute.BATTLE.path()}>{EN.app.battle}</NavLink>
      {online.isVisible() && <OnlineNavigationLinks />}
    </nav>
  );
}

export function OnlineNavigationLinks() {
  return (
    <>
      <NavLink to={AppRoute.GALLERY.path()}>{EN.app.published}</NavLink>
      <NavLink to={AppRoute.LEADERBOARD.path()}>{EN.app.leaderboard}</NavLink>
    </>
  );
}

export function PreferencesMenu() {
  return (
    <details className="preferences-menu">
      <summary>{EN.app.preferences}</summary>
      <div className="preferences-panel">
        <p>{EN.app.motionExplanation}</p>
        <MotionPicker />
      </div>
    </details>
  );
}

export function DesktopHeaderControls() {
  return (
    <>
      <HeaderNavigation />
      <AccountControls />
    </>
  );
}

export function MobileHeaderControls() {
  return (
    <details className="mobile-menu">
      <summary>{EN.app.menu}</summary>
      <div className="mobile-menu-panel">
        <HeaderNavigation />
        <AccountControls />
      </div>
    </details>
  );
}
