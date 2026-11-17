function directionToAction(dir) {
  switch (dir) {
    case "north":
      return { type: "move", direction: "north" };
    case "east":
      return { type: "move", direction: "east" };
    case "south":
      return { type: "move", direction: "south" };
    case "west":
      return { type: "move", direction: "west" };
    default:
      return { type: "wait" };
  }
}

function decide(state) {
  const { x, y } = state.self;
  const cells = state.map.cells;

  const east = cells[y]?.[x + 1];
  if (east === "floor" || east === "exit") {
    return directionToAction("east");
  }

  const south = cells[y + 1]?.[x];
  if (south === "floor" || south === "exit") {
    return directionToAction("south");
  }

  return { type: "wait" };
}
