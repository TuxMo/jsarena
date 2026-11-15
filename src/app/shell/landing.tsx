import { Link } from "react-router";
import { Challenges } from "../../core/challenges/catalog";
import EN from "../../core/ui/locale/en.json";
import { PageHeading } from "../../core/ui/page-header";
import { AppRoute } from "../routes/app-route";

export function Landing() {
  const [first] = Challenges.ALL.all();
  return (
    <section className="landing">
      <PageHeading title={EN.app.promise} />
      <p className="lede">{EN.app.pitch}</p>
      <div className="button-row">
        <Link className="call-to-action" to={AppRoute.LEARN.child(first.id)}>
          {EN.app.startDebugging}
        </Link>
        <Link className="call-to-action secondary" to={AppRoute.BATTLE.path()}>
          {EN.app.enterPit}
        </Link>
      </div>
      <p>{EN.app.noAccount}</p>
      <p>
        <Link to={AppRoute.MONSTERS.path()}>{EN.app.gallery}</Link>
      </p>
    </section>
  );
}
