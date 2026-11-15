import { disposeServices } from "@specs/helpers/platform/services";
import { renderInApp } from "@specs/helpers/ui/in-app";
import { unmountAll } from "@specs/helpers/ui/render";
import { useRunnable } from "@src/app/workbench/diagnostic/use-runnable";
import type { LanguageId } from "@src/core/contracts/strategy";
import { afterEach, describe, expect, it } from "vitest";
import { page } from "vitest/browser";

afterEach(async () => {
  await unmountAll();
  disposeServices();
});

function Probe({ language }: { readonly language: LanguageId }) {
  return <output>{String(useRunnable(language))}</output>;
}

describe("useRunnable", () => {
  it("can run JavaScript", async () => {
    await renderInApp(<Probe language="javascript" />);
    await expect.element(page.getByRole("status")).toHaveTextContent("true");
  });

  it("cannot run a language the arena has no runtime for", async () => {
    await renderInApp(<Probe language="cobol" />);
    await expect.element(page.getByRole("status")).toHaveTextContent("false");
  });
});
