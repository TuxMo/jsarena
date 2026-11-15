import { Link, NavLink } from "react-router";
import EN from "../../../core/ui/locale/en.json";
import { AccountControls } from "../../account/account-controls";
import { AppRoute } from "../../routes/app-route";
import { MotionPicker } from "../motion-picker";

export function AppHeader() {
  return (
    <header className="app-header">
      <Link to={AppRoute.HOME.path()} className="brand">
        {EN.app.brand}
      </Link>
      <nav aria-label={EN.app.navigation}>
        <NavLink to={AppRoute.LEARN.path()}>{EN.app.learn}</NavLink>
        <NavLink to={AppRoute.BATTLE.path()}>{EN.app.battle}</NavLink>
        <NavLink to={AppRoute.GALLERY.path()}>{EN.app.published}</NavLink>
        <NavLink to={AppRoute.LEADERBOARD.path()}>{EN.app.leaderboard}</NavLink>
      </nav>
      <MotionPicker />
      <AccountControls />
    </header>
  );
}
