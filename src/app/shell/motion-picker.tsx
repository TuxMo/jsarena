import { MotionPreferences } from "../../core/storage/settings";
import EN from "../../core/ui/locale/frame.en.json";
import { useMotion } from "../motion/use-motion";
import { SelectedPreference } from "./selected-preference";

export function MotionPicker() {
  const motion = useMotion();
  const preferences = MotionPreferences.ALL.names();
  return (
    <label className="motion-setting">
      {EN.app.motion}
      <select
        value={motion.preference()}
        onChange={(event) => motion.choose(new SelectedPreference(event).name())}
      >
        {preferences.map((preference) => (
          <option key={preference} value={preference}>
            {EN.app.motionOptions[preference]}
          </option>
        ))}
      </select>
    </label>
  );
}
