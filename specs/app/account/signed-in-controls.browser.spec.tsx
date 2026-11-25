import { unmountAll } from "@specs/helpers/ui/render";
import { SignedInControls } from "@src/app/account/signed-in-controls";
import EN from "@src/core/ui/locale/frame.en.json";
import { afterEach, describe, expect, it } from "vitest";
import { page } from "vitest/browser";
import { renderAccount } from "./render-account";
import { GET_PROFILE, GET_SESSION, json, SESSION, WITH_HANDLE } from "./support";

afterEach(unmountAll);
describe("SignedInControls", () => {
  it("shows the handle beside the sign-out and delete actions", async () => {
    const routes = { [GET_SESSION]: () => json(SESSION), [GET_PROFILE]: WITH_HANDLE };
    await renderAccount(<SignedInControls />, routes, { hinted: true });
    await expect.element(page.getByText("Handle: ada")).toBeVisible();
    await expect
      .element(page.getByRole("button", { name: EN.account.deleteAccount }))
      .toBeVisible();
  });
});
