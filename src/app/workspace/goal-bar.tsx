import type { ReactNode } from "react";
import EN from "../../core/ui/locale/en.json";
import { PageHeading } from "../../core/ui/page-header";
import { MediaQuery } from "../shell/media/media-query";
import { useMediaQuery } from "../shell/media/use-media-query";

export type GoalBarProps = {
  readonly title: string;
  readonly goal: string;
  readonly detail?: string;
  readonly leading?: ReactNode;
  readonly trailing?: ReactNode;
};

export function GoalBar({ title, goal, detail, leading, trailing }: GoalBarProps) {
  return (
    <section className="card goal-bar" aria-label={EN.learn.goal}>
      <div className="goal-row">
        {leading}
        <div className="goal-text">
          <PageHeading title={title} />
          <span className="goal-label">{EN.learn.goal}:</span> <span className="goal">{goal}</span>
        </div>
        {trailing}
      </div>
      {detail && <GoalDetail detail={detail} />}
    </section>
  );
}

export function GoalDetail({ detail }: { readonly detail: string }) {
  const phone = useMediaQuery(MediaQuery.PHONE);
  if (!phone) {
    return <p className="goal-detail">{detail}</p>;
  }
  return (
    <details className="goal-detail goal-disclosure">
      <summary>{EN.learn.briefing}</summary>
      <p>{detail}</p>
    </details>
  );
}
