import variant from "@jitl/quickjs-wasmfile-release-sync";
import { newQuickJSWASMModuleFromVariant } from "quickjs-emscripten-core";
import { ExecutionLimits } from "../limits";
import { SandboxHost, type SandboxPort } from "../worker/host";
import { GuestRunner } from "./runner";

void new SandboxHost(self as unknown as SandboxPort).serve(
  async () =>
    new GuestRunner(await newQuickJSWASMModuleFromVariant(variant), ExecutionLimits.DEFAULT),
);
