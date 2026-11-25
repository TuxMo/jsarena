import { Link } from "react-router";
import { AppearanceGenerator } from "../../core/appearance/generator";
import EN from "../../core/ui/locale/frame.en.json";
import { MonsterPortrait } from "../../core/ui/monster-portrait";
import { PageHeading } from "../../core/ui/page-header";
import { AppRoute } from "../routes/app-route";

export function Landing() {
  return (
    <section className="landing">
      <LandingHero />
      <LandingJourney />
    </section>
  );
}

export function LandingHero() {
  return (
    <div className="landing-hero">
      <div className="landing-copy">
        <PageHeading title={EN.app.promise} />
        <p className="lede">{EN.app.pitch}</p>
        <LandingActions />
        <p className="landing-assurance">{EN.app.noAccount}</p>
      </div>
      <div className="landing-arena">
        <LandingMonsters />
      </div>
    </div>
  );
}

export function LandingMonsters() {
  const generator = AppearanceGenerator.CURRENT;
  const copy = EN.app;
  const cast = copy.arenaCast;
  return (
    <div className="landing-cast">
      {cast.map(({ name, seed }) => (
        <MonsterPortrait key={name} name={name} appearance={generator.create(seed)} />
      ))}
    </div>
  );
}

export function LandingActions() {
  return (
    <div className="button-row landing-actions">
      <Link className="call-to-action" to={AppRoute.LEARN.intro()}>
        {EN.app.startDebugging}
      </Link>
      <Link className="call-to-action secondary" to={AppRoute.BATTLE.path()}>
        {EN.app.enterPit}
      </Link>
    </div>
  );
}

export function LandingJourney() {
  return (
    <ol className="landing-journey">
      <li>
        <span>1</span>
        <strong>{EN.app.journeyRepair}</strong>
      </li>
      <li>
        <span>2</span>
        <strong>{EN.app.journeyWatch}</strong>
      </li>
      <li>
        <span>3</span>
        <strong>{EN.app.journeyBattle}</strong>
      </li>
    </ol>
  );
}
