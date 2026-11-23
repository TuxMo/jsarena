import type { Dispatch, SetStateAction } from "react";
import type { ProfileBook } from "../../../core/storage/profile";
import { LabLook } from "./look";

export class LabLoading {
  constructor(private readonly profile: ProfileBook) {}
  async start(setLook: Dispatch<SetStateAction<LabLook | undefined>>): Promise<void> {
    const appearance = await this.profile.appearance();
    setLook(new LabLook(appearance));
  }
}
