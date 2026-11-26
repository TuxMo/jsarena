import { useState } from "react";
import { MediaQuery } from "../../../app/shell/media/media-query";
import { useMediaQuery } from "../../../app/shell/media/use-media-query";
import { LessonListControls, LessonListVisibility } from "./lesson-list-visibility";
export function useLessonList(): LessonListControls {
  const narrow = useMediaQuery(MediaQuery.WORKSPACE_NARROW);
  const [visibility, change] = useState(() => LessonListVisibility.initially(narrow));
  return new LessonListControls(visibility, change);
}
