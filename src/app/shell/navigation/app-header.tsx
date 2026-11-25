import { Link, NavLink } from "react-router";
import EN from "../../../core/ui/locale/frame.en.json";
import { AccountControls } from "../../account/account-controls";
import { AppRoute } from "../../routes/app-route";
import { MediaQuery } from "../media/media-query";
import { useMediaQuery } from "../media/use-media-query";
import { MotionPicker } from "../motion-picker";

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
  return (
    <nav aria-label={EN.app.navigation}>
      <NavLink to={AppRoute.LEARN.path()}>{EN.app.learn}</NavLink>
      <NavLink to={AppRoute.BATTLE.path()}>{EN.app.battle}</NavLink>
      <NavLink to={AppRoute.GALLERY.path()}>{EN.app.published}</NavLink>
      <NavLink to={AppRoute.LEADERBOARD.path()}>{EN.app.leaderboard}</NavLink>
    </nav>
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
      <PreferencesMenu />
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
        <PreferencesMenu />
        <AccountControls />
      </div>
    </details>
  );
}
