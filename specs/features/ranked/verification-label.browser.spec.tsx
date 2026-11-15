import { render, unmountAll } from "@specs/helpers/ui/render";
import { VerificationLabel } from "@src/features/ranked/verification-label";
import { afterEach, describe, expect, it } from "vitest";
import { page } from "vitest/browser";

afterEach(unmountAll);

describe("VerificationLabel", () => {
  it("says a local result is local and unverified", async () => {
    await render(<VerificationLabel state="local" />);
    await expect.element(page.getByText("Local result.", { exact: false })).toBeVisible();
  });

  it("says a submitted result was accepted but not re-checked by the server", async () => {
    await render(<VerificationLabel state="submitted" />);
    await expect
      .element(page.getByText("Submitted. Accepted but not re-checked by the server."))
      .toBeVisible();
  });

  it("uses different text for each state", async () => {
    const local = await render(<VerificationLabel state="local" />);
    const localText = local.container.textContent;
    await local.unmount();
    const submitted = await render(<VerificationLabel state="submitted" />);
    expect(submitted.container.textContent).not.toBe(localText);
  });
});
