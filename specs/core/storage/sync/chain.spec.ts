import { Chain } from "@src/core/storage/sync/chain";
import { describe, expect, it } from "vitest";

describe("Chain", () => {
  it("runs tasks one after another in the order they were given", async () => {
    const chain = new Chain();
    const order: string[] = [];
    const slow = chain.run(async () => {
      await new Promise((resolve) => setTimeout(resolve, 10));
      order.push("slow");
    });
    const quick = chain.run(async () => void order.push("quick"));
    await Promise.all([slow, quick]);
    expect(order).toEqual(["slow", "quick"]);
  });
  it("passes a failure to its caller and still runs the next task", async () => {
    const chain = new Chain();
    const failed = chain.run(() => Promise.reject(new Error("down")));
    const next = chain.run(async () => undefined);
    await expect(failed).rejects.toThrow("down");
    await expect(next).resolves.toBeUndefined();
  });
  it("hands the result of a task to its caller", async () => {
    await expect(new Chain().run(async () => 7)).resolves.toBe(7);
  });
});
