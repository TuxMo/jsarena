import { useServices } from "../../../app/services/services";
import { AppearanceLook } from "../../../core/appearance/customization/look";
import type { ProfileBook } from "../../../core/storage/profile";

export function CancelAppearance({
  onChange,
}: {
  readonly onChange: (look: AppearanceLook) => void;
}) {
  const { profile } = useServices();
  return (
    <button type="button" onClick={() => void new LabCancellation(profile, onChange).run()}>
      Cancel
    </button>
  );
}
class LabCancellation {
  constructor(
    private readonly profile: ProfileBook,
    private readonly change: (look: AppearanceLook) => void,
  ) {}
  async run(): Promise<void> {
    const appearance = await this.profile.appearance();
    this.change(new AppearanceLook(appearance));
  }
}
