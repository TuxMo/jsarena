import { Link } from "react-router";
import EN from "../../core/ui/locale/en.json";
import { PageHeading } from "../../core/ui/page-header";
import { AppRoute } from "../routes/app-route";

export function NotFound() {
  return (
    <section className="not-found">
      <PageHeading title={EN.app.notFoundTitle} />
      <p>{EN.app.notFoundBody}</p>
      <Link to={AppRoute.HOME.path()}>{EN.app.home}</Link>
    </section>
  );
}
