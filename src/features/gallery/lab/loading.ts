import type { Dispatch, SetStateAction } from "react";
import { AppearanceLook } from "../../../core/appearance/customization/look";
import type { ProfileBook } from "../../../core/storage/profile";

export class LabLoading {
  constructor(private readonly profile: ProfileBook) {}
  async start(setLook: Dispatch<SetStateAction<AppearanceLook | undefined>>): Promise<void> {
    const appearance = await this.profile.appearance();
    setLook(new AppearanceLook(appearance));
  }
}
