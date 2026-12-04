import type { TrackLesson } from "../../../core/challenges/track-catalog";
import { TrackChallenges } from "../../../core/challenges/track-catalog";
import EN from "../../../core/ui/locale/en.json";
import { Template } from "../../../core/ui/text/template";
import { StepLink } from "./step-link";

export type LessonStepperProps = { readonly lesson: TrackLesson };

class LessonSteps {
  private readonly lesson: TrackLesson;

  constructor(lesson: TrackLesson) {
    this.lesson = lesson;
  }

  position(): string {
    const { challenge, track } = this.lesson;
    const position = track.positionOf(challenge.id) + 1;
    return new Template(EN.learn.position).fill({ position, total: track.count() });
  }

  before() {
    return this.challengeAt(-1);
  }

  after() {
    return this.challengeAt(1);
  }

  private challengeAt(offset: number) {
    const { challenge, track } = this.lesson;
    const position = track.positionOf(challenge.id) + offset;
    const lessonId = track.lessonAt(position);
    return lessonId ? new TrackChallenges(track).find(lessonId) : undefined;
  }
}

export function LessonStepper({ lesson }: LessonStepperProps) {
  const steps = new LessonSteps(lesson);
  const { track } = lesson;
  const trackId = track.id;
  return (
    <div className="lesson-stepper button-row">
      <StepLink
        target={steps.before()}
        trackId={trackId}
        label={EN.learn.previousStep}
        arrow={EN.learn.previousArrow}
      />
      <span className="pill">{steps.position()}</span>
      <StepLink
        target={steps.after()}
        trackId={trackId}
        label={EN.learn.nextStep}
        arrow={EN.learn.nextArrow}
      />
    </div>
  );
}

export function LessonNextLink({ lesson }: LessonStepperProps) {
  const steps = new LessonSteps(lesson);
  const { track } = lesson;
  return (
    <StepLink
      target={steps.after()}
      trackId={track.id}
      label={EN.learn.nextLesson}
      arrow={`${EN.learn.nextLessonButton} ${EN.learn.nextArrow}`}
    />
  );
}
