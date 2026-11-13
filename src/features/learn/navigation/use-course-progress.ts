import { useEffect, useState } from "react";
import { useServices } from "../../../app/services";
import { CourseProgress } from "./course-progress";

export function useCourseProgress(): CourseProgress {
  const { progress } = useServices();
  const [completed, setCompleted] = useState<ReadonlySet<string>>(new Set());
  useEffect(() => {
    void progress.completed().then(setCompleted);
  }, [progress]);
  return new CourseProgress(completed);
}
