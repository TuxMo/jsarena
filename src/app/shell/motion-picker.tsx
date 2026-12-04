import { MotionPreferences } from "../../core/storage/settings";
import EN from "../../core/ui/locale/frame.en.json";
import { SelectMenu } from "../../core/ui/select/select-menu";
import { useMotion } from "../motion/use-motion";
import { SelectedPreference } from "./selected-preference";

export function MotionPicker() {
  const motion = useMotion();
  const preferences = MotionPreferences.ALL.names();
  const options = preferences.map((value) => ({ value, label: EN.app.motionOptions[value] }));
  return (
    <div className="motion-setting">
      <span>{EN.app.motion}</span>
      <SelectMenu
        label={EN.app.motion}
        value={motion.preference()}
        options={options}
        onChange={(preference) => motion.choose(new SelectedPreference(preference).name())}
      />
    </div>
  );
}
