import type { TrackLesson } from "../../../core/challenges/track-catalog";
import { TrackChallenges } from "../../../core/challenges/track-catalog";
import EN from "../../../core/ui/locale/en.json";
import { Template } from "../../../core/ui/text/template";
import { StepLink } from "./step-link";

export type LessonStepperProps = { readonly lesson: TrackLesson };

export function LessonStepper({ lesson }: LessonStepperProps) {
  const { challenge, track } = lesson;
  const trackChallenges = new TrackChallenges(track);
  const position = new Template(EN.learn.position).fill({
    position: track.positionOf(challenge.id) + 1,
    total: track.count(),
  });
  const beforeId = track.lessonAt(track.positionOf(challenge.id) - 1);
  const afterId = track.lessonAt(track.positionOf(challenge.id) + 1);
  const before = beforeId ? trackChallenges.find(beforeId) : undefined;
  const after = afterId ? trackChallenges.find(afterId) : undefined;
  return (
    <div className="lesson-stepper button-row">
      <StepLink target={before} label={EN.learn.previousStep} arrow={EN.learn.previousArrow} />
      <span className="pill">{position}</span>
      <StepLink target={after} label={EN.learn.nextStep} arrow={EN.learn.nextArrow} />
    </div>
  );
}
