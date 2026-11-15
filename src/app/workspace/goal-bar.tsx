import type { ReactNode } from "react";
import EN from "../../core/ui/locale/en.json";
import { PageHeading } from "../../core/ui/page-header";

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
      {detail && <p className="goal-detail">{detail}</p>}
    </section>
  );
}
