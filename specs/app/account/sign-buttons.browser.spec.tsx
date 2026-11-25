import { unmountAll } from "@specs/helpers/ui/render";
import { SignInButton } from "@src/app/account/sign-in-button";
import { SignOutButton } from "@src/app/account/sign-out-button";
import EN from "@src/core/ui/locale/frame.en.json";
import { afterEach, describe, expect, it } from "vitest";
import { page, userEvent } from "vitest/browser";
import { renderAccount } from "./render-account";
import { GET_PROFILE, GET_SESSION, json, SESSION, SIGN_IN, SIGN_OUT, WITH_HANDLE } from "./support";

afterEach(unmountAll);
const START = { [SIGN_IN]: () => json({ url: "https://accounts.example/auth" }) };
const SIGNED_IN = {
  [GET_SESSION]: () => json(SESSION),
  [GET_PROFILE]: WITH_HANDLE,
  [SIGN_OUT]: () => json({ success: true }),
};

describe("SignInButton", () => {
  it("sends the player to sign in and returns to the same page", async () => {
    const { page: location } = await renderAccount(<SignInButton />, START, { page: "/battle" });
    await userEvent.click(page.getByRole("button", { name: EN.account.signIn }));
    await expect.poll(() => location.went).toEqual(["https://accounts.example/auth"]);
  });

  it("works from the keyboard", async () => {
    const { page: location } = await renderAccount(<SignInButton />, START);
    await userEvent.tab();
    await userEvent.keyboard("{Enter}");
    await expect.poll(() => location.went.length).toBe(1);
  });
});

describe("SignOutButton", () => {
  it("returns the player to anonymous mode", async () => {
    const { session } = await renderAccount(<SignOutButton />, SIGNED_IN, { hinted: true });
    await expect.poll(() => session.snapshot().state.isSignedIn()).toBe(true);
    await userEvent.click(page.getByRole("button", { name: EN.account.signOut }));
    await expect.poll(() => session.snapshot().state.isSignedIn()).toBe(false);
  });
});
