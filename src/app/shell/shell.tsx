import { type RefObject, Suspense, useEffect, useRef } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router";
import { EN } from "../../core/ui/locale/en";
import { ROUTES } from "../routes";
import { useServices } from "../services";
import { Loading } from "./loading";
import { MotionPicker } from "./motion-picker";
import { RouteBoundary } from "./route-boundary";

const MAIN_ID = "main";

export function Shell() {
  const { storageAvailable } = useServices();
  const { pathname, search } = useLocation();
  const main = useRef<HTMLElement>(null);
  useFocusOnNavigate(main, pathname);
  return (
    <div className="app">
      <a className="skip-link" href={`#${MAIN_ID}`}>
        {EN.app.skip}
      </a>
      <AppHeader />
      {!storageAvailable && <p className="notice">{EN.app.savesOff}</p>}
      <main id={MAIN_ID} ref={main} tabIndex={-1}>
        <RouteBoundary key={pathname + search}>
          <Suspense fallback={<Loading text={EN.app.loading} />}>
            <Outlet />
          </Suspense>
        </RouteBoundary>
      </main>
      <footer className="app-footer">{EN.app.footer}</footer>
    </div>
  );
}

function AppHeader() {
  return (
    <header className="app-header">
      <Link to={ROUTES.home} className="brand">
        {EN.app.brand}
      </Link>
      <nav aria-label={EN.app.navigation}>
        <NavLink to={ROUTES.learn}>{EN.app.learn}</NavLink>
        <NavLink to={ROUTES.battle}>{EN.app.battle}</NavLink>
      </nav>
      <MotionPicker />
    </header>
  );
}

function useFocusOnNavigate(main: RefObject<HTMLElement | null>, pathname: string): void {
  const shown = useRef(pathname);
  useEffect(() => {
    if (pathname !== shown.current) {
      shown.current = pathname;
      main.current?.focus();
    }
  }, [main, pathname]);
}
