import type { ImportNotice, NoticeSlot } from "./import-notice";
export class FileImport {
  constructor(
    private readonly notice: ImportNotice,
    private readonly slot: NoticeSlot,
  ) {}
  async run(file: File): Promise<void> {
    this.slot.show(await this.notice.of(file));
  }
}
