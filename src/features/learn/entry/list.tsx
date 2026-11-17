import { useParams } from "react-router";
import { RouteParameter } from "../../../app/routes/app-route";
import { LessonList } from "../lesson-list";
import "../styles.css";

export function LessonListEntry() {
  const trackId = useParams()[RouteParameter.TRACK_ID.name];
  if (!trackId) {
    return null;
  }
  return <LessonList trackId={trackId} />;
}

export default LessonListEntry;
