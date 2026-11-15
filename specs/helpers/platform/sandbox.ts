import variant from "@jitl/quickjs-wasmfile-release-sync";
import { Language, type Strategy } from "@src/core/contracts/strategy";
import { ExecutionLimits } from "@src/core/sandbox/limits";
import type { SourceSandbox } from "@src/core/sandbox/protocol";
import { GuestRunner } from "@src/core/sandbox/quickjs/runner";
import { RuntimeRegistry } from "@src/core/sandbox/registry";
import { newQuickJSWASMModuleFromVariant } from "quickjs-emscripten-core";

export async function javascriptSandbox(): Promise<SourceSandbox> {
  const guest = new GuestRunner(
    await newQuickJSWASMModuleFromVariant(variant),
    ExecutionLimits.DEFAULT,
  );
  return {
    decide: async (request) => guest.run(request),
    cancel: () => undefined,
    dispose: () => undefined,
  };
}

export async function realSandbox(): Promise<RuntimeRegistry> {
  const sandbox = await javascriptSandbox();
  return new RuntimeRegistry(new Map([[Language.JAVASCRIPT.name, () => sandbox]]));
}

export function javascript(source: string): Strategy {
  return { language: Language.JAVASCRIPT.name, source };
}
