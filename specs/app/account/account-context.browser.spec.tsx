import { render, unmountAll } from "@specs/helpers/ui/render";
import { useAccountSession } from "@src/app/account/account-context";
import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(unmountAll);

function Probe() {
  useAccountSession();
  return null;
}

describe("useAccountSession", () => {
  it("refuses to run outside the app's account provider", async () => {
    const quiet = vi.spyOn(console, "error").mockImplementation(() => undefined);
    await expect(render(<Probe />)).rejects.toThrow("The account is not available");
    quiet.mockRestore();
  });
});
