import { useEffect, useState } from "react";
import { useServices } from "../../../app/services/services";
import { CompletionLoader, CourseProgress } from "./course-progress";
export function useCourseProgress(): CourseProgress {
  const { progress } = useServices();
  const [completed, setCompleted] = useState<ReadonlySet<string>>(new Set());
  useEffect(() => new CompletionLoader(progress).start(setCompleted), [progress]);
  return new CourseProgress(completed);
}
