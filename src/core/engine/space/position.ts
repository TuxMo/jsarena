import type { Direction } from "../../contracts/action";
import type { Coordinates } from "../../contracts/state";

const OFFSETS: Readonly<Record<Direction, Coordinates>> = {
  north: { x: 0, y: -1 },
  east: { x: 1, y: 0 },
  south: { x: 0, y: 1 },
  west: { x: -1, y: 0 },
};

export function step(position: Coordinates, direction: Direction): Coordinates {
  const offset = OFFSETS[direction];
  return { x: position.x + offset.x, y: position.y + offset.y };
}

export function manhattanDistance(from: Coordinates, to: Coordinates): number {
  return Math.abs(from.x - to.x) + Math.abs(from.y - to.y);
}

export function samePosition(first: Coordinates, second: Coordinates): boolean {
  return first.x === second.x && first.y === second.y;
}
