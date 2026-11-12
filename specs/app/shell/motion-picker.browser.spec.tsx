import { disposeServices, specServices } from "@specs/helpers/platform/services";
import { renderInApp } from "@specs/helpers/ui/in-app";
import { unmountAll } from "@specs/helpers/ui/render";
import { MotionPicker } from "@src/app/shell/motion-picker";
import { afterEach, describe, expect, it } from "vitest";
import { page, userEvent } from "vitest/browser";

afterEach(async () => {
  await unmountAll();
  disposeServices();
});

describe("MotionPicker", () => {
  it("names each preference in words", async () => {
    await renderInApp(<MotionPicker />);
    const options = [...document.querySelectorAll("option")].map((option) => option.textContent);
    expect(options).toHaveLength(3);
    expect(options.every((text) => text !== null && text.length > 0)).toBe(true);
  });

  it("saves the chosen preference", async () => {
    const services = await specServices();
    await renderInApp(<MotionPicker />, { services });
    await userEvent.selectOptions(page.getByRole("combobox", { name: "Motion" }), "reduced");
    await expect.poll(async () => (await services.settings.load()).motion).toBe("reduced");
  });
});
