import { render, unmountAll } from "@specs/helpers/ui/render";
import type { TurnRecord } from "@src/core/contracts/turn";
import { EventLog } from "@src/core/ui/event-log";
import { CombatantLanguages } from "@src/core/ui/text/languages";
import { afterEach, describe, expect, it, vi } from "vitest";
import { page } from "vitest/browser";

afterEach(unmountAll);

const turns: TurnRecord[] = [
  {
    round: 1,
    actorId: "hero",
    decision: { kind: "action", action: { type: "wait" } },
    logs: ["thinking"],
    events: [{ kind: "waited", actorId: "hero" }],
  },
  {
    round: 1,
    actorId: "ghost",
    decision: { kind: "action", action: { type: "attack", target: "hero" } },
    logs: [],
    events: [{ kind: "attacked", actorId: "ghost", targetId: "hero", damage: 2, health: 8 }],
  },
];

const nameOf = (id: string) => (id === "hero" ? "You" : "Chaser");
const languageOf = { of: (id: string) => (id === "hero" ? "javascript" : undefined) };

describe("EventLog", () => {
  it("lists each turn as text", async () => {
    await render(<EventLog turns={turns} nameOf={nameOf} languageOf={languageOf} />);
    await expect
      .element(page.getByText("Chaser attacked You for 2 damage (8 health left)."))
      .toBeVisible();
  });

  it("labels each entry with its round", async () => {
    const { container } = await render(
      <EventLog turns={turns} nameOf={nameOf} languageOf={languageOf} />,
    );
    expect(
      [...container.querySelectorAll("li")].map(
        (item) => item.querySelector("strong")?.textContent,
      ),
    ).toEqual(["Round 1", "Round 1"]);
  });

  it("shows what the strategy logged during its turn", async () => {
    await render(<EventLog turns={turns} nameOf={nameOf} languageOf={languageOf} />);
    await expect.element(page.getByText("console.log: thinking")).toBeVisible();
  });

  it("marks the latest turn as current", async () => {
    const { container } = await render(
      <EventLog turns={turns} nameOf={nameOf} languageOf={languageOf} />,
    );
    expect(container.querySelector('[aria-current="step"]')?.textContent).toContain(
      "Chaser attacked",
    );
  });

  it("invites the player to step through when no turn has been shown yet", async () => {
    const { container } = await render(
      <EventLog turns={[]} nameOf={nameOf} languageOf={languageOf} />,
    );
    expect(container.textContent).toBe("Press Play or Next turn to watch the turns.");
  });

  it("keeps the newest turn in view as the log grows", async () => {
    const style = document.createElement("style");
    style.textContent = ".event-log { max-height: 60px; overflow: auto; }";
    document.head.append(style);
    const many = Array.from(
      { length: 12 },
      (_, index) => ({ ...turns[0], round: index + 1 }) as TurnRecord,
    );
    const { container } = await render(
      <EventLog turns={many} nameOf={nameOf} languageOf={languageOf} />,
    );
    const list = container.querySelector("ol") as HTMLOListElement;
    expect(list.scrollTop + list.clientHeight).toBeGreaterThanOrEqual(list.scrollHeight - 1);
    style.remove();
  });

  it("announces the newest turn to screen readers", async () => {
    const { container } = await render(
      <EventLog turns={turns} nameOf={nameOf} languageOf={languageOf} />,
    );
    expect(container.querySelector("[aria-live=polite]")?.textContent).toBe(
      "Round 1: Chaser attacked You for 2 damage (8 health left).",
    );
  });

  it("keeps the newest turn silent when told not to announce it", async () => {
    const { container } = await render(
      <EventLog turns={turns} nameOf={nameOf} languageOf={languageOf} announce={false} />,
    );
    expect(container.querySelector("[aria-live=polite]")?.textContent).toBe("");
  });
  it("lists two events of the same kind in one turn without confusing them", async () => {
    const errors = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const doubled = [
      { ...turns[0], events: [turns[0]?.events[0], turns[0]?.events[0]] } as TurnRecord,
    ];
    const { container } = await render(
      <EventLog turns={doubled} nameOf={nameOf} languageOf={languageOf} />,
    );
    expect([container.querySelectorAll(".event-line").length, errors.mock.calls.length]).toEqual([
      2, 0,
    ]);
    errors.mockRestore();
  });
  it("names a dropped log tail in words", async () => {
    const truncated: TurnRecord[] = [
      { ...turns[0], logs: ["[jsarena:logs-truncated]"] } as TurnRecord,
    ];
    await render(<EventLog turns={truncated} nameOf={nameOf} languageOf={languageOf} />);
    await expect
      .element(page.getByText("console.log: later lines were dropped to stay within the log limit"))
      .toBeVisible();
  });
  it("labels log lines neutrally for a strategy whose language has no label of its own", async () => {
    await render(<EventLog turns={turns} nameOf={nameOf} languageOf={CombatantLanguages.NONE} />);
    await expect.element(page.getByText("Logged: thinking")).toBeVisible();
  });
});
