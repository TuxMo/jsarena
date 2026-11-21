import { useParams } from "react-router";
import { RouteParameter } from "../../app/routes/app-route";
import { NotFound } from "../../app/shell/not-found";
import { TrackChallenges, type TrackLesson } from "../../core/challenges/track-catalog";
import { type Track, TracksRegistry } from "../../core/challenges/track-types";
import { Language } from "../../core/contracts/strategy";
import { LessonLoader } from "./lesson-loader";

class LessonSelection {
  private readonly parameters: Record<string, string | undefined>;

  constructor(parameters: Record<string, string | undefined>) {
    this.parameters = parameters;
  }

  lesson(): TrackLesson | undefined {
    const track = this.track();
    if (!track) {
      return undefined;
    }
    return new TrackChallenges(track).lesson(this.lessonId(), Language.JAVASCRIPT.name);
  }

  private track(): Track | undefined {
    const registry = TracksRegistry.INSTANCE;
    return registry.find(this.trackId());
  }

  private trackId(): string {
    return this.parameters[RouteParameter.TRACK_ID.name] ?? "";
  }

  private lessonId(): string {
    return this.parameters[RouteParameter.LESSON_ID.name] ?? "";
  }
}

export function LessonPage() {
  const selection = new LessonSelection(useParams());
  const lesson = selection.lesson();
  const challenge = lesson?.challenge;
  const lessonId = challenge?.id;
  return lesson && lessonId ? <LessonLoader key={lessonId} lesson={lesson} /> : <NotFound />;
}
