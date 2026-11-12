import type { PlayerView } from "@src/core/contracts/view";

export function specView(overrides: Partial<PlayerView> = {}): PlayerView {
  return {
    turn: 1,
    self: { id: "hero", x: 0, y: 0, health: 10 },
    map: { width: 1, height: 1, cells: [["floor"]] },
    enemies: [],
    ...overrides,
  };
}
