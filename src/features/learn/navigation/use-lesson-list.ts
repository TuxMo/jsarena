import { useState } from "react";
import { LessonListControls, LessonListVisibility } from "./lesson-list-visibility";
export function useLessonList(): LessonListControls {
  const [visibility, change] = useState(() => LessonListVisibility.initially());
  return new LessonListControls(visibility, change);
}
