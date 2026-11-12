import variant from "@jitl/quickjs-wasmfile-release-sync";
import { LANGUAGES, type Strategy } from "@src/core/contracts/strategy";
import { DEFAULT_LIMITS } from "@src/core/sandbox/limits";
import type { SourceSandbox } from "@src/core/sandbox/protocol";
import { GuestRunner } from "@src/core/sandbox/quickjs/runner";
import { RuntimeRegistry } from "@src/core/sandbox/registry";
import { newQuickJSWASMModuleFromVariant } from "quickjs-emscripten-core";

export async function javascriptSandbox(): Promise<SourceSandbox> {
  const guest = new GuestRunner(await newQuickJSWASMModuleFromVariant(variant), DEFAULT_LIMITS);
  return {
    decide: async (request) => guest.run(request),
    cancel: () => undefined,
    dispose: () => undefined,
  };
}

export async function realSandbox(): Promise<RuntimeRegistry> {
  const sandbox = await javascriptSandbox();
  return new RuntimeRegistry(new Map([[LANGUAGES.javascript, () => sandbox]]));
}

export function javascript(source: string): Strategy {
  return { language: LANGUAGES.javascript, source };
}
