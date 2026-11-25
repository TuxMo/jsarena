import { Suspense, useRef } from "react";
import { Link, Outlet, useLocation } from "react-router";
import EN from "../../core/ui/locale/frame.en.json";
import { AppRoute } from "../routes/app-route";
import { LazyView } from "../routes/lazy-view";
import { useServices } from "../services/services";
import { Loading } from "./loading";
import { AppHeader, PreferencesMenu } from "./navigation/app-header";
import { MainRegion } from "./navigation/main-region";
import { useNavigationFocus } from "./navigation/use-navigation-focus";
import { RouteBoundary } from "./route-boundary";

export function Shell() {
  const { storageAvailable } = useServices();
  const { pathname, search } = useLocation();
  const main = useRef<HTMLElement>(null);
  useNavigationFocus(main, pathname);
  return (
    <div className="app">
      <a className="skip-link" href={MainRegion.SHELL.anchor()}>
        {EN.app.skip}
      </a>
      <AppHeader />
      <Suspense fallback={null}>{LazyView.SYNC_PANEL.element()}</Suspense>
      {!storageAvailable && <p className="notice">{EN.app.savesOff}</p>}
      <main id={MainRegion.SHELL.id()} ref={main} tabIndex={-1}>
        <RouteBoundary key={pathname + search}>
          <Suspense fallback={<Loading text={EN.app.loading} />}>
            <Outlet />
          </Suspense>
        </RouteBoundary>
      </main>
      <footer className="app-footer">
        <span>{EN.app.footer}</span>
        <Link to={AppRoute.MONSTERS.path()}>{EN.app.howMonsters}</Link>
        <PreferencesMenu />
      </footer>
    </div>
  );
}
