import variant from "@jitl/quickjs-wasmfile-release-sync";
import { newQuickJSWASMModuleFromVariant } from "quickjs-emscripten-core";
import { DEFAULT_LIMITS } from "../limits";
import { type SandboxPort, serveSandbox } from "../worker/host";
import { GuestRunner } from "./runner";

void serveSandbox(
  self as unknown as SandboxPort,
  async () => new GuestRunner(await newQuickJSWASMModuleFromVariant(variant), DEFAULT_LIMITS),
);
