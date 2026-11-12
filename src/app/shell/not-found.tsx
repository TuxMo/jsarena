import { Link } from "react-router";
import { EN } from "../../core/ui/locale/en";
import { PageHeading } from "../../core/ui/page-header";
import { ROUTES } from "../routes";

export function NotFound() {
  return (
    <section className="not-found">
      <PageHeading title={EN.app.notFoundTitle} />
      <p>{EN.app.notFoundBody}</p>
      <Link to={ROUTES.home}>{EN.app.home}</Link>
    </section>
  );
}
