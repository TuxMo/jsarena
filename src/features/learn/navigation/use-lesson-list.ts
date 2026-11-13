import { useState } from "react";
import { NARROW_SCREEN_QUERY, useMediaQuery } from "../../../app/shell/use-media-query";

export type LessonList = { readonly open: boolean; readonly toggle: () => void };

export function useLessonList(): LessonList {
  const narrow = useMediaQuery(NARROW_SCREEN_QUERY);
  const [open, setOpen] = useState(!narrow);
  return { open, toggle: () => setOpen(!open) };
}
