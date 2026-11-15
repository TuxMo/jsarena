import { unmountAll } from "@specs/helpers/ui/render";
import { RequiresHandle } from "@src/app/account/requires-handle";
import { afterEach, describe, expect, it } from "vitest";
import { page, userEvent } from "vitest/browser";
import { renderAccount } from "./render-account";
import {
  GET_PROFILE,
  GET_SESSION,
  json,
  PUT_HANDLE,
  SESSION,
  WITH_HANDLE,
  WITHOUT_HANDLE,
} from "./support";

afterEach(unmountAll);

const HINTED = { hinted: true };
const NO_HANDLE = { [GET_SESSION]: () => json(SESSION), [GET_PROFILE]: WITHOUT_HANDLE };

const view = (routes: Parameters<typeof renderAccount>[1]) =>
  renderAccount(
    <RequiresHandle action="play ranked battles">
      <p>Ranked content</p>
    </RequiresHandle>,
    routes,
    HINTED,
  );

describe("RequiresHandle", () => {
  it("waits for the account to be read before deciding", async () => {
    const pending = new Promise<Response>(() => undefined);
    await view({ [GET_SESSION]: () => json(SESSION), [GET_PROFILE]: () => pending });
    await expect.element(page.getByText("Checking your account.")).toBeVisible();
    expect(page.getByText("Ranked content").query()).toBeNull();
  });
  it("shows its content once the account has a handle", async () => {
    await view({ [GET_SESSION]: () => json(SESSION), [GET_PROFILE]: WITH_HANDLE });
    await expect.element(page.getByText("Ranked content")).toBeVisible();
  });
  it("asks for a handle instead of showing the content when there is none", async () => {
    await view(NO_HANDLE);
    await expect.element(page.getByText("Choose a handle to play ranked battles.")).toBeVisible();
    expect(page.getByText("Ranked content").query()).toBeNull();
  });
  it("shows the content after the handle is saved", async () => {
    await view({ ...NO_HANDLE, [PUT_HANDLE]: () => json({ handle: "ada_1" }) });
    await userEvent.click(page.getByRole("button", { name: "Choose your handle" }));
    await userEvent.fill(page.getByRole("textbox", { name: "Handle" }), "ada_1");
    await userEvent.click(page.getByRole("button", { name: "Save handle" }));
    await expect.element(page.getByText("Ranked content")).toBeVisible();
  });
  it("keeps the content hidden when the prompt is dismissed", async () => {
    await view(NO_HANDLE);
    await userEvent.click(page.getByRole("button", { name: "Choose your handle" }));
    await userEvent.click(page.getByRole("button", { name: "Close" }));
    expect(page.getByText("Ranked content").query()).toBeNull();
  });
});
