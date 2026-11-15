import { render, unmountAll } from "@specs/helpers/ui/render";
import { Anonymous } from "@src/app/account/session/state";
import { ApiClient } from "@src/app/api/client";
import { Endpoint } from "@src/app/api/endpoint";
import type { Fetcher } from "@src/app/api/transport";
import { useRemote } from "@src/app/remote/use-remote";
import { ExactShape } from "@src/core/shape/exact";
import { NumberBounds, NumberShape } from "@src/core/shape/numbers";
import { afterEach, describe, expect, it, vi } from "vitest";
import { page, userEvent } from "vitest/browser";

afterEach(unmountAll);

const ENDPOINT: Endpoint<{ readonly count: number }> = new Endpoint(
  { method: "GET", path: "/api/count", access: "public", timeoutMilliseconds: 1000 },
  new ExactShape({ count: new NumberShape(NumberBounds.between(0, 100)) }),
);

function Probe({ client }: { readonly client: ApiClient }) {
  const loaded = useRemote(client, ENDPOINT);
  const remote = loaded.remote();
  const text = remote.show({
    loading: () => "loading",
    failed: () => "failed",
    ready: (value) => `count ${value.count}`,
  });
  const failure = remote.show({
    loading: () => "no failure",
    failed: (cause) => cause.code,
    ready: () => "no failure",
  });
  return (
    <div>
      <p>{text}</p>
      <p>{failure}</p>
      <button type="button" onClick={() => loaded.retry()}>
        again
      </button>
    </div>
  );
}

function clientAnswering(...replies: Response[]) {
  const queue = [...replies];
  const fetcher = vi.fn<Fetcher>(async () => queue.shift() as Response);
  return { client: new ApiClient(new Anonymous(), fetcher), fetcher };
}

const reply = (status: number, body: unknown) => new Response(JSON.stringify(body), { status });

describe("useRemote", () => {
  it("starts loading and then holds the answer", async () => {
    const { client } = clientAnswering(reply(200, { count: 3 }));
    await render(<Probe client={client} />);
    await expect.element(page.getByText("count 3")).toBeVisible();
  });
  it("holds the failure when the call fails", async () => {
    const { client } = clientAnswering(reply(500, { error: { code: "db.failed" } }));
    await render(<Probe client={client} />);
    await expect.element(page.getByText("db.failed")).toBeVisible();
  });
  it("asks again when told to retry", async () => {
    const { client, fetcher } = clientAnswering(
      reply(500, { error: { code: "db.failed" } }),
      reply(200, { count: 7 }),
    );
    await render(<Probe client={client} />);
    await expect.element(page.getByText("db.failed")).toBeVisible();
    await userEvent.click(page.getByRole("button", { name: "again" }));
    await expect.element(page.getByText("count 7")).toBeVisible();
    expect(fetcher).toHaveBeenCalledTimes(2);
  });
  it("ignores an answer that arrives after a newer request", async () => {
    const slow = Promise.withResolvers<Response>();
    const replies = [slow.promise, Promise.resolve(reply(200, { count: 2 }))];
    const fetcher = vi.fn<Fetcher>(() => replies.shift() as Promise<Response>);
    const client = new ApiClient(new Anonymous(), fetcher);
    await render(<Probe client={client} />);
    await userEvent.click(page.getByRole("button", { name: "again" }));
    await expect.element(page.getByText("count 2")).toBeVisible();
    slow.resolve(reply(200, { count: 99 }));
    await expect.element(page.getByText("count 2")).toBeVisible();
  });
});
