import { unmountAll } from "@specs/helpers/ui/render";
import { AccountStatus } from "@src/app/account/account-status";
import EN from "@src/core/ui/locale/frame.en.json";
import { afterEach, describe, expect, it } from "vitest";
import { page } from "vitest/browser";
import { renderAccount } from "./render-account";

afterEach(unmountAll);

describe("AccountStatus", () => {
  it("has an empty live region ready before anything is announced", async () => {
    await renderAccount(<AccountStatus />, {});
    const region = page.getByRole("status").element();
    expect([region.textContent, region.getAttribute("aria-live")]).toEqual(["", null]);
  });

  it("announces that sign-in did not complete", async () => {
    await renderAccount(<AccountStatus />, {}, { page: "/learn?auth=failed" });
    await expect.element(page.getByRole("status")).toHaveTextContent(EN.account.denied);
  });
});
