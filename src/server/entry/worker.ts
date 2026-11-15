import { EnvironmentAuth } from "../auth/environment-auth";
import { ServerLogger } from "../logging/logger";
import { Composition } from "./composition";
export default new Composition(
  EnvironmentAuth.standard(),
  ServerLogger.toWorkerOutput().logger(),
).application();
