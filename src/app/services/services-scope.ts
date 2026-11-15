import { Scope } from "../scope/scope";
import type { Services } from "./services";

export class ServicesScope extends Scope<Services> {
  static readonly HERE = new ServicesScope("Services are not available outside the app");
}
