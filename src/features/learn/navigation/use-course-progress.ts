import { useEffect, useState } from "react";
import { useServices } from "../../../app/services/services";
import { CompletionLoader, CourseProgress } from "./course-progress";

export function useCourseProgress(): CourseProgress {
  const { progress } = useServices();
  const [completedByTrack, setCompletedByTrack] = useState<
    ReadonlyMap<string, ReadonlySet<string>>
  >(new Map());
  useEffect(() => new CompletionLoader(progress).start(setCompletedByTrack), [progress]);
  return new CourseProgress(completedByTrack);
}
