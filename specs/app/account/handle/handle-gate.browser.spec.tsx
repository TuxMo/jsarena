import { unmountAll } from "@specs/helpers/ui/render";
import { HandleGate } from "@src/app/account/handle/handle-gate";
import { UnclaimedHandle, UnknownHandle } from "@src/app/account/handle/handle-standing";
import { afterEach, describe, expect, it, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { renderAccount } from "../render-account";
import {
  failure,
  GET_PROFILE,
  GET_SESSION,
  json,
  PUT_HANDLE,
  SESSION,
  WITH_HANDLE,
  WITHOUT_HANDLE,
} from "../support";

afterEach(unmountAll);
const NO_HANDLE = { [GET_SESSION]: () => json(SESSION), [GET_PROFILE]: WITHOUT_HANDLE };
const HINTED = { hinted: true };

async function startGate(routes: Parameters<typeof renderAccount>[1], onReady = vi.fn()) {
  const view = await renderAccount(
    <HandleGate onReady={onReady}>
      {(start) => (
        <button type="button" onClick={start}>
          Publish
        </button>
      )}
    </HandleGate>,
    routes,
    HINTED,
  );
  await expect.poll(() => view.session.snapshot().state.isSignedIn()).toBe(true);
  await expect
    .poll(() => view.session.snapshot().state.standing())
    .not.toStrictEqual(new UnknownHandle());
  return { ...view, onReady };
}
const start = () => userEvent.click(page.getByRole("button", { name: "Publish" }));
const field = () => page.getByRole("textbox", { name: "Handle" });

describe("HandleGate", () => {
  it("runs the action straight away when the player has a handle", async () => {
    const { onReady } = await startGate({
      [GET_SESSION]: () => json(SESSION),
      [GET_PROFILE]: WITH_HANDLE,
    });
    await start();
    expect([onReady.mock.calls.length, page.getByRole("dialog").query()]).toEqual([1, null]);
  });

  it("asks for a handle first and starts nothing yet", async () => {
    const { onReady } = await startGate(NO_HANDLE);
    await start();
    await expect.element(page.getByRole("dialog", { name: "Choose your handle" })).toBeVisible();
    expect(onReady).not.toHaveBeenCalled();
  });

  it("closes the prompt and starts nothing when dismissed", async () => {
    const { onReady } = await startGate(NO_HANDLE);
    await start();
    await userEvent.click(page.getByRole("button", { name: "Close" }));
    expect([onReady.mock.calls.length, page.getByRole("dialog").query()]).toEqual([0, null]);
  });

  it("closes the prompt and starts nothing when Escape is pressed", async () => {
    const { onReady, session } = await startGate(NO_HANDLE);
    await start();
    await userEvent.keyboard("{Escape}");
    expect([
      onReady.mock.calls.length,
      page.getByRole("dialog").query(),
      session.snapshot().state.standing(),
    ]).toStrictEqual([0, null, new UnclaimedHandle()]);
  });

  it("saves the handle, closes the prompt, and then starts the action", async () => {
    const routes = { ...NO_HANDLE, [PUT_HANDLE]: () => json({ handle: "ada_1" }) };
    const { onReady } = await startGate(routes);
    await start();
    await userEvent.fill(field(), "ada_1");
    await userEvent.click(page.getByRole("button", { name: "Save handle" }));
    await expect.poll(() => onReady.mock.calls.length).toBe(1);
    await expect.element(page.getByRole("dialog")).not.toBeInTheDocument();
  });

  it("saves from the keyboard", async () => {
    const routes = { ...NO_HANDLE, [PUT_HANDLE]: () => json({ handle: "ada_1" }) };
    const { onReady } = await startGate(routes);
    await start();
    await userEvent.fill(field(), "ada_1");
    await userEvent.keyboard("{Enter}");
    await expect.poll(() => onReady.mock.calls.length).toBe(1);
  });

  it("puts the cursor in the field when the prompt opens", async () => {
    await startGate(NO_HANDLE);
    await start();
    await expect.element(field()).toHaveFocus();
  });

  it("shows the reason beside the field, tied to it, and keeps what was typed", async () => {
    const routes = { ...NO_HANDLE, [PUT_HANDLE]: () => failure("handle.taken", 409) };
    const { onReady } = await startGate(routes);
    await start();
    await userEvent.fill(field(), "ada_1");
    await userEvent.click(page.getByRole("button", { name: "Save handle" }));
    const message = "That handle is already taken. Choose another.";
    await expect.element(page.getByRole("alert")).toHaveTextContent(message);
    const describedBy = field().element().getAttribute("aria-describedby") ?? "";
    const reason = page.getByRole("alert").element().id;
    expect([
      describedBy.split(" ").includes(reason),
      field().element().getAttribute("aria-invalid"),
    ]).toEqual([true, "true"]);
    await expect.element(field()).toHaveValue("ada_1");
    expect(onReady).not.toHaveBeenCalled();
  });

  it("says the limit was reached when there were too many changes", async () => {
    const limited = () => failure("rate.limited", 429, { retryAfterSeconds: 60 });
    await startGate({ ...NO_HANDLE, [PUT_HANDLE]: limited });
    await start();
    await userEvent.fill(field(), "ada_1");
    await userEvent.click(page.getByRole("button", { name: "Save handle" }));
    await expect
      .element(page.getByRole("alert"))
      .toHaveTextContent("You have reached the limit for this action. Try again in 60 seconds.");
  });

  it("clears the reason once a later save works", async () => {
    const answers = [failure("handle.format", 400), json({ handle: "ada_1" })];
    const routes = { ...NO_HANDLE, [PUT_HANDLE]: () => answers.shift() as Response };
    const { onReady } = await startGate(routes);
    await start();
    await userEvent.fill(field(), "a");
    await userEvent.keyboard("{Enter}");
    await expect.poll(() => page.getByRole("alert").element().textContent).toContain("Use 3 to 20");
    await userEvent.fill(field(), "ada_1");
    await userEvent.keyboard("{Enter}");
    await expect.poll(() => onReady.mock.calls.length).toBe(1);
  });
});
