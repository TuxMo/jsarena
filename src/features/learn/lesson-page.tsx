import { useParams } from "react-router";
import { RouteParameter } from "../../app/routes/app-route";
import { NotFound } from "../../app/shell/not-found";
import { TrackChallenges } from "../../core/challenges/track-catalog";
import { TracksRegistry } from "../../core/challenges/track-types";
import { Language } from "../../core/contracts/strategy";
import { LessonLoader } from "./lesson-loader";

class LessonPageData {
  readonly trackId: string;
  readonly lessonId: string;

  constructor(params: Record<string, string | undefined>) {
    this.trackId = params[RouteParameter.TRACK_ID.name] ?? "";
    this.lessonId = params[RouteParameter.LESSON_ID.name] ?? "";
  }

  isValid(): boolean {
    return this.trackId !== "" && this.lessonId !== "";
  }
}

class LessonFinder {
  readonly track: TrackChallenges;

  constructor(trackId: string) {
    const track = TracksRegistry.INSTANCE.find(trackId);
    if (!track) {
      throw new Error("Track not found");
    }
    this.track = new TrackChallenges(track);
  }

  find(lessonId: string, language: string) {
    return this.track.lesson(lessonId, language);
  }
}

export function LessonPage() {
  const params = useParams();
  const data = new LessonPageData(params);
  if (!data.isValid()) {
    return <NotFound />;
  }

  try {
    const finder = new LessonFinder(data.trackId);
    const lesson = finder.find(data.lessonId, Language.JAVASCRIPT.name);
    if (!lesson) {
      return <NotFound />;
    }
    return <LessonLoader key={data.lessonId} lesson={lesson} />;
  } catch {
    return <NotFound />;
  }
}
