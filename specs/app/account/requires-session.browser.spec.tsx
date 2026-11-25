import { unmountAll } from "@specs/helpers/ui/render";
import { RequiresSession } from "@src/app/account/requires-session";
import EN from "@src/core/ui/locale/frame.en.json";
import { afterEach, describe, expect, it } from "vitest";
import { page } from "vitest/browser";
import { renderAccount } from "./render-account";
import { GET_PROFILE, GET_SESSION, json, SESSION, WITH_HANDLE } from "./support";

afterEach(unmountAll);
const SIGNED_IN = { [GET_SESSION]: () => json(SESSION), [GET_PROFILE]: WITH_HANDLE };
const publish = (
  <RequiresSession action={EN.account.publishAction}>
    <button type="button">Publish</button>
  </RequiresSession>
);

describe("RequiresSession", () => {
  it("shows a sign-in prompt in place of the action while signed out", async () => {
    await renderAccount(publish, {});
    await expect.element(page.getByText("Sign in to publish your monster.")).toBeVisible();
    await expect.element(page.getByRole("button", { name: EN.account.signIn })).toBeVisible();
    expect(page.getByRole("button", { name: "Publish" }).query()).toBeNull();
  });

  it("shows the action once signed in", async () => {
    await renderAccount(publish, SIGNED_IN, { hinted: true });
    await expect.element(page.getByRole("button", { name: "Publish" })).toBeVisible();
    expect(page.getByText("Sign in to publish your monster.").query()).toBeNull();
  });
});
