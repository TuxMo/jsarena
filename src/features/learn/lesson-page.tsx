import { useParams } from "react-router";
import { RouteParameter } from "../../app/routes/app-route";
import { NotFound } from "../../app/shell/not-found";
import { Challenges } from "../../core/challenges/catalog";
import { Language } from "../../core/contracts/strategy";
import { LessonLoader } from "./lesson-loader";
export function LessonPage() {
  const lessonId = useParams()[RouteParameter.LESSON_ID.name];
  const lesson = Challenges.ALL.lesson(lessonId, Language.JAVASCRIPT.name);
  return lesson === undefined ? <NotFound /> : <LessonLoader key={lessonId} lesson={lesson} />;
}
