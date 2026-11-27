import { Link } from "react-router";
import EN from "../../core/ui/locale/frame.en.json";
import { PageHeading } from "../../core/ui/page-header";
import { AppRoute } from "../routes/app-route";
import "./not-found.css";

export function NotFound() {
  return (
    <section className="not-found">
      <div className="not-found-mark" aria-hidden="true">
        404
      </div>
      <div className="not-found-message">
        <PageHeading title={EN.app.notFoundTitle} />
        <p>{EN.app.notFoundBody}</p>
        <Link className="not-found-home" to={AppRoute.HOME.path()}>
          {EN.app.home}
        </Link>
      </div>
    </section>
  );
}
