import { MOTION_PREFERENCES, type MotionPreference } from "../../core/storage/settings";
import { EN } from "../../core/ui/locale/en";
import { useMotion } from "../settings";

export function MotionPicker() {
  const motion = useMotion();
  return (
    <label className="motion-setting">
      {EN.app.motion}
      <select
        value={motion.preference}
        onChange={(event) => motion.choose(event.target.value as MotionPreference)}
      >
        {MOTION_PREFERENCES.map((preference) => (
          <option key={preference} value={preference}>
            {EN.app.motionOptions[preference]}
          </option>
        ))}
      </select>
    </label>
  );
}
