import { Link } from "react-router";
import { CHALLENGES } from "../../core/challenges/catalog";
import { EN } from "../../core/ui/locale/en";
import { PageHeading } from "../../core/ui/page-header";
import { lessonPath, ROUTES } from "../routes";

export function Landing() {
  return (
    <section className="landing">
      <PageHeading title={EN.app.promise} />
      <p className="lede">{EN.app.pitch}</p>
      <div className="button-row">
        <Link className="call-to-action" to={lessonPath(CHALLENGES[0].id)}>
          {EN.app.startDebugging}
        </Link>
        <Link className="call-to-action secondary" to={ROUTES.battle}>
          {EN.app.enterPit}
        </Link>
      </div>
      <p>{EN.app.noAccount}</p>
      <p>
        <Link to={ROUTES.monsters}>{EN.app.gallery}</Link>
      </p>
    </section>
  );
}
