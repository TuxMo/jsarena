import { disposeServices, specServices } from "@specs/helpers/platform/services";
import { ErrorCatcher } from "@specs/helpers/ui/error-boundary";
import { render, unmountAll } from "@specs/helpers/ui/render";
import { ServicesContext } from "@src/app/services";
import { MotionProvider, useMotion } from "@src/app/settings";
import { act } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { page, userEvent } from "vitest/browser";

afterEach(async () => {
  await unmountAll();
  disposeServices();
});

function MotionProbe() {
  const motion = useMotion();
  return (
    <button type="button" onClick={() => motion.choose("reduced")}>
      {`${motion.preference}:${String(motion.reduced)}`}
    </button>
  );
}

function IdentityProbe({ seen }: { readonly seen: Set<unknown> }) {
  seen.add(useMotion());
  return null;
}

describe("MotionProvider", () => {
  it("loads the saved preference", async () => {
    const services = await specServices();
    await services.settings.save({ motion: "full" });
    await render(
      <ServicesContext.Provider value={services}>
        <MotionProvider>
          <MotionProbe />
        </MotionProvider>
      </ServicesContext.Provider>,
    );
    await expect.element(page.getByRole("button", { name: "full:false" })).toBeVisible();
  });

  it("applies and saves a new preference", async () => {
    const services = await specServices();
    await render(
      <ServicesContext.Provider value={services}>
        <MotionProvider>
          <MotionProbe />
        </MotionProvider>
      </ServicesContext.Provider>,
    );
    await userEvent.click(page.getByRole("button"));
    await expect.element(page.getByRole("button", { name: "reduced:true" })).toBeVisible();
    await expect.poll(() => services.settings.load()).toEqual({ motion: "reduced" });
  });
  it("keeps a choice made before the saved preference finished loading", async () => {
    const services = await specServices();
    const loading = Promise.withResolvers<{ motion: "full" }>();
    vi.spyOn(services.settings, "load").mockReturnValue(loading.promise);
    await render(
      <ServicesContext.Provider value={services}>
        <MotionProvider>
          <MotionProbe />
        </MotionProvider>
      </ServicesContext.Provider>,
    );
    await userEvent.click(page.getByRole("button"));
    await act(async () => loading.resolve({ motion: "full" }));
    expect(page.getByRole("button").element().textContent).toBe("reduced:true");
  });
  it("gives the same setting to its readers until something changes", async () => {
    const services = await specServices();
    const seen = new Set<unknown>();
    const tree = () => (
      <ServicesContext.Provider value={services}>
        <MotionProvider>
          <IdentityProbe seen={seen} />
        </MotionProvider>
      </ServicesContext.Provider>
    );
    const { rerender } = await render(tree());
    await vi.waitFor(() => expect(seen.size).toBeGreaterThan(0));
    const before = seen.size;
    await rerender(tree());
    expect(seen.size).toBe(before);
  });
});

describe("useMotion", () => {
  it("explains that it needs the app around it", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    await render(
      <ErrorCatcher>
        <MotionProbe />
      </ErrorCatcher>,
    );
    await expect
      .element(page.getByRole("alert"))
      .toHaveTextContent("Motion settings are not available outside the app");
  });
});
