import { HandleLength } from "../../../core/identity/handle";
import EN from "../../../core/ui/locale/frame.en.json";
import { Template } from "../../../core/ui/text/template";
export class HandleHint {
  static readonly STANDARD = new HandleHint(HandleLength.STANDARD);
  constructor(private readonly length: HandleLength) {}
  text(): string {
    return new Template(EN.account.handleHint).fill({
      minimum: this.length.minimum(),
      maximum: this.length.maximum(),
    });
  }
}
