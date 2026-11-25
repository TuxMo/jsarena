import { unmountAll } from "@specs/helpers/ui/render";
import { AccountControls } from "@src/app/account/account-controls";
import EN from "@src/core/ui/locale/frame.en.json";
import { afterEach, describe, expect, it } from "vitest";
import { page, userEvent } from "vitest/browser";
import { renderAccount } from "./render-account";
import {
  DELETE_ACCOUNT,
  failure,
  GET_PROFILE,
  GET_SESSION,
  json,
  SESSION,
  WITH_HANDLE,
  WITHOUT_HANDLE,
} from "./support";

afterEach(unmountAll);
const SIGNED_IN = { [GET_SESSION]: () => json(SESSION), [GET_PROFILE]: WITH_HANDLE };

describe("AccountControls", () => {
  it("offers sign-in to an anonymous player and nothing else", async () => {
    await renderAccount(<AccountControls />, {});
    await expect.element(page.getByRole("button", { name: EN.account.signIn })).toBeVisible();
    expect(page.getByRole("button", { name: EN.account.signOut }).query()).toBeNull();
  });

  it("shows only the chosen handle and the account actions once signed in", async () => {
    const { rendered } = await renderAccount(<AccountControls />, SIGNED_IN, { hinted: true });
    await expect.element(page.getByText("Handle: ada")).toBeVisible();
    await expect.element(page.getByRole("button", { name: EN.account.signOut })).toBeVisible();
    expect(rendered.container.textContent).not.toMatch(/@|u1/);
  });

  it("says when no handle has been chosen yet", async () => {
    const routes = { ...SIGNED_IN, [GET_PROFILE]: WITHOUT_HANDLE };
    await renderAccount(<AccountControls />, routes, { hinted: true });
    await expect.element(page.getByText(EN.account.noHandle)).toBeVisible();
  });

  it("asks before deleting and keeps the account when the player backs out", async () => {
    await renderAccount(<AccountControls />, SIGNED_IN, { hinted: true });
    await userEvent.click(page.getByRole("button", { name: EN.account.deleteAccount }));
    await expect
      .poll(() => page.getByRole("alertdialog").element().textContent)
      .toContain(EN.account.deleteQuestion);
    await userEvent.click(page.getByRole("button", { name: EN.account.deleteKeep }));
    expect(page.getByRole("alertdialog").query()).toBeNull();
    await expect
      .element(page.getByRole("button", { name: EN.account.deleteAccount }))
      .toBeVisible();
  });

  it("deletes the account when confirmed and says so", async () => {
    const routes = { ...SIGNED_IN, [DELETE_ACCOUNT]: () => json({ deleted: true }) };
    await renderAccount(<AccountControls />, routes, { hinted: true });
    await userEvent.click(page.getByRole("button", { name: EN.account.deleteAccount }));
    await userEvent.click(page.getByRole("button", { name: EN.account.deleteConfirm }));
    await expect.element(page.getByRole("status")).toHaveTextContent(EN.account.deleted);
    await expect.element(page.getByRole("button", { name: EN.account.signIn })).toBeVisible();
  });

  it("tells the player when deletion did not finish and offers it again", async () => {
    const routes = { ...SIGNED_IN, [DELETE_ACCOUNT]: () => failure("deletion.failed", 500) };
    await renderAccount(<AccountControls />, routes, { hinted: true });
    await userEvent.click(page.getByRole("button", { name: EN.account.deleteAccount }));
    await userEvent.click(page.getByRole("button", { name: EN.account.deleteConfirm }));
    await expect
      .poll(() => page.getByRole("status").element().textContent)
      .toContain("did not finish");
    await expect
      .element(page.getByRole("button", { name: EN.account.deleteAccount }))
      .toBeVisible();
  });
});
