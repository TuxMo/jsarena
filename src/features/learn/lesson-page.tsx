import { useParams } from "react-router";
import { RouteParameter } from "../../app/routes/app-route";
import { NotFound } from "../../app/shell/not-found";
import { TrackChallenges } from "../../core/challenges/track-catalog";
import { TracksRegistry } from "../../core/challenges/track-types";
import { Language } from "../../core/contracts/strategy";
import { LessonLoader } from "./lesson-loader";

export function LessonPage() {
  const params = useParams();
  const trackId = params[RouteParameter.TRACK_ID.name];
  const lessonId = params[RouteParameter.LESSON_ID.name];
  if (!trackId || !lessonId) {
    return <NotFound />;
  }
  const track = TracksRegistry.INSTANCE.find(trackId);
  if (!track) {
    return <NotFound />;
  }
  const trackChallenges = new TrackChallenges(track);
  const lesson = trackChallenges.lesson(lessonId, Language.JAVASCRIPT.name);
  if (!lesson) {
    return <NotFound />;
  }
  return <LessonLoader key={lessonId} lesson={lesson} />;
}
